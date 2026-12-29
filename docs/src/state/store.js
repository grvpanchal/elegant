/**
 * The site's one store.
 *
 * Reducers are pure, operations do the work (storage, network) and components
 * reach neither: a container passes them props and turns their events into
 * operations. What an operation needs from outside arrives as its third
 * argument, so a test can hand it something else.
 */
import { applyMiddleware, legacy_createStore as createStore } from "redux";
import { withExtraArgument } from "redux-thunk";
import { createIdentity } from "elegant/utils/identity/index.js";
import { syncMiddleware } from "elegant/state/sync/sync.middleware.js";
import rootReducer from "elegant/state/rootReducer.js";

export const createAppStore = (services) =>
  createStore(rootReducer, applyMiddleware(withExtraArgument(services), syncMiddleware));

export const store = createAppStore({ identity: createIdentity() });
