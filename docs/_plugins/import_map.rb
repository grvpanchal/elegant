# frozen_string_literal: true

require "digest"
require "json"

# {% import_map body %} writes the page's import map, and the preloads for what
# this page will ask for.
#
# There is no bundler. docs/src/ is served as it is written, and a module names
# another as "elegant/<path under src>". The map gives each name its URL with a
# digest of the file on the end, so a deploy never mixes a new module with one
# the browser cached from the old site.
#
# A module that imports another is found out one request at a time. This reads
# the same imports at build time and says all of them up front: main.js, and the
# modules behind each custom element in `body` (src/registry.js names those).
# They are asked for at low priority: the words on the page need the stylesheet
# and no script, and 60 modules ahead of it cost 0.4 s of first paint on slow 4G.
module ImportMap
  PREFIX = "elegant/"
  ENTRY = "main.js"
  REGISTRY = "elegant/registry.js"
  VENDOR = {
    "@runtime" => "assets/vendor/runtime-preact.mjs",
    "lit-html" => "assets/vendor/lit-html.mjs",
    "redux" => "assets/vendor/redux.mjs",
    "redux-thunk" => "assets/vendor/redux-thunk.mjs",
    "reselect" => "assets/vendor/reselect.mjs"
  }.freeze
  # What src/utils/prose.js puts around a Markdown page's code.
  PROSE = { 'class="code-tabs' => "app-code-tabs", 'class="highlight' => "app-copy-button" }.freeze
  STATIC_IMPORT = /^\s*(?:import|export)\s[^;"']*?["']([^"']+)["']|^\s*\}\s*from\s+["']([^"']+)["']/.freeze

  # The map of one build. Every page asks for it, so it is worked out once.
  class Graph
    attr_reader :urls

    def initialize(site)
      root = File.join(site.source, "src")
      modules = Dir[File.join(root, "**", "*.js")].reject { |path| path.end_with?(".test.js", ".stories.js") }
      files = modules.sort.to_h { |path| [PREFIX + path.delete_prefix("#{root}/"), path] }
      VENDOR.each { |name, path| files[name] = File.join(site.source, path) }

      base = site.config["baseurl"].to_s.chomp("/")
      @urls = files.transform_values do |path|
        "#{base}/#{path.delete_prefix("#{site.source}/")}?v=#{Digest::SHA256.file(path).hexdigest[0, 8]}"
      end
      @imports = files.transform_values do |path|
        File.read(path, encoding: "UTF-8").scan(STATIC_IMPORT).map { |match| match.compact.first }.select { |name| files.key?(name) }
      end
      # A container is listed after the component it wraps, and wins.
      @elements = File.read(files.fetch(REGISTRY), encoding: "UTF-8").scan(/"(app-[\w-]+)": \(\) => import\("([^"]+)"\)/).to_h
    end

    def needed_by(html)
      tags = html.scan(/<(app-[\w-]+)/).flatten.uniq
      tags |= PROSE.select { |markup, _| html.include?(markup) }.values
      closure([PREFIX + ENTRY, *@elements.values_at(*tags).compact])
    end

    private

    def closure(names, found = [])
      names.each do |name|
        next if found.include?(name)

        found << name
        closure(@imports.fetch(name), found)
      end
      found
    end
  end

  def self.graph(site)
    site.config["import_map_graph"] ||= Graph.new(site)
  end

  class Tag < Liquid::Tag
    def initialize(tag, markup, tokens)
      super
      @variable = markup.strip
    end

    def render(context)
      graph = ImportMap.graph(context.registers[:site])
      preloads = graph.needed_by(context[@variable].to_s).map do |name|
        %(<link rel="modulepreload" fetchpriority="low" href="#{graph.urls[name]}">)
      end
      [
        %(<script type="importmap">#{JSON.generate("imports" => graph.urls)}</script>),
        *preloads,
        %(<script type="module">import "#{PREFIX}#{ENTRY}";</script>)
      ].join("\n")
    end
  end
end

# `jekyll serve` builds again in the same process, with files that have changed.
Jekyll::Hooks.register(:site, :after_reset) { |site| site.config.delete("import_map_graph") }
Liquid::Template.register_tag("import_map", ImportMap::Tag)
