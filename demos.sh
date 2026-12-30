# Builds the site as it is published: every template's app and Storybook under
# docs/demos/, the Jekyll site, the Agent Skills and the site's own Storybook.
set -e

echo "building the templates..."
npm run build

echo "copying them into docs/demos..."
rm -rf docs/demos
mkdir -p docs/demos/storybooks
for template in build/*/; do
  name=$(basename "$template")
  cp -R "build/$name/dist" "docs/demos/$name"
  cp -R "build/$name/storybook-static" "docs/demos/storybooks/$name"
done

echo "Building Jekyll docs..."
cd docs
bundle exec jekyll build

# Copy Agent Skills into the built site so the download widget links
# resolve same-origin (the browser's `download` attribute is ignored
# cross-origin, so linking at github.com/raw would not actually
# trigger a download).
echo "Copying skills into _site..."
mkdir -p _site/skills
cp -R ../skills/* _site/skills/

# The site's own Storybook. Its stories show the HTML that Jekyll has just
# written, so it comes after the site. Without it /storybook/ would be a page
# that says how to run it, so a failure stops here.
echo "building the site's Storybook..."
npm install
npm run build-storybook
cp -R storybook-static/. _site/storybook/

echo "Docs build complete."
