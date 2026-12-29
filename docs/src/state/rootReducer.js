import { combineReducers } from "redux";
import account from "elegant/state/account/account.reducer.js";
import catalog from "elegant/state/catalog/catalog.reducer.js";
import progress from "elegant/state/progress/progress.reducer.js";
import purchases from "elegant/state/purchases/purchases.reducer.js";
import sync from "elegant/state/sync/sync.reducer.js";
import workspace from "elegant/state/workspace/workspace.reducer.js";

export default combineReducers({ account, catalog, progress, purchases, sync, workspace });
