import { getNamespace } from "elegant/state/account/account.selectors.js";
import { markProgress, readProgress } from "elegant/state/progress/progress.actions.js";
import { merged, withDone } from "elegant/state/progress/progress.helper.js";
import { getEntries } from "elegant/state/progress/progress.selectors.js";
import { download } from "elegant/utils/download.js";
import { readJSON, writeJSON } from "elegant/utils/storage.js";

/**
 * Progress belongs to whoever is signed in. A guest has the original key, so
 * nothing recorded before accounts existed is stranded.
 */
const PROGRESS_KEY = "elegant.progress.v1";
const keyFor = (namespace) => PROGRESS_KEY + (namespace ? `:${namespace}` : "");

export const writeProgress = (namespace, entries) => writeJSON(keyFor(namespace), entries);

export const loadProgress = () => (dispatch, getState) => {
  const namespace = getNamespace(getState());
  dispatch(readProgress({ entries: readJSON(keyFor(namespace), {}), guest: readJSON(keyFor(""), {}) }));
};

/**
 * What is stored now, because another tab may have added to it since this page
 * loaded. With storage blocked, what this page has is all there is.
 */
const latest = (getState) => readJSON(keyFor(getNamespace(getState())), getEntries(getState()));

export const setDone = (key, done, at) => (dispatch, getState) => {
  const entries = withDone(latest(getState), key, done, at);
  writeProgress(getNamespace(getState()), entries);
  dispatch(markProgress(key, done, entries));
};

/** Add records from another device, or from a guest. Returns how many were new. */
export const mergeProgress = (records) => (dispatch, getState) => {
  const { added, entries } = merged(latest(getState), records);
  if (added) {
    writeProgress(getNamespace(getState()), entries);
    dispatch(readProgress({ entries }));
  }
  return added;
};

export const resetProgress = () => (dispatch, getState) => {
  writeProgress(getNamespace(getState()), {});
  dispatch(readProgress({ entries: {} }));
};

export const exportProgress = () => (dispatch, getState) => {
  download(JSON.stringify(getEntries(getState()), null, 2), "elegant-progress.json");
};
