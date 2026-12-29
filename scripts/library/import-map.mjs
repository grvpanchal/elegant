/**
 * Lets Node run the site's modules as the browser does.
 *
 *   node --import ./scripts/library/import-map.mjs --test <files>
 *
 * docs/src names its modules through the page's import map
 * (docs/_plugins/import_map.rb). Node has no import map, so this resolves the
 * same names to the same files. "test-kit" is for the tests only.
 */
import { register } from "node:module";

register("./import-map-hooks.mjs", import.meta.url);
