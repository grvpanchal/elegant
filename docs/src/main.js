/**
 * The one script every page loads. Everything else is an ES module it reaches
 * through the page's import map, and only for the components on that page.
 */
import { components, containers } from "elegant/registry.js";
import { checkLink, loadProfiles, startSession } from "elegant/state/account/account.operations.js";
import { store } from "elegant/state/store.js";
import { autoload } from "elegant/utils/autoload.js";
import { enhanceProse } from "elegant/utils/prose.js";

store.dispatch(startSession());
enhanceProse(document.querySelector("main"));
autoload({ ...components, ...containers });

// An email link opened in a tab that is already here changes only the hash, and
// another tab may tick something off or switch profile.
addEventListener("hashchange", () => store.dispatch(checkLink()));
addEventListener("storage", ({ key }) => {
  if (key?.startsWith("elegant.progress.v1") || key === "elegant.accounts.v1") store.dispatch(loadProfiles());
});
