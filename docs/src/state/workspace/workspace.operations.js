import { setDone } from "elegant/state/progress/progress.operations.js";
import {
  editDraft,
  readStarter,
  readStarterSuccess,
  runTestsLog,
  runTestsStart,
  runTestsSuccess,
  workspaceError,
} from "elegant/state/workspace/workspace.actions.js";
import { getWorkspace } from "elegant/state/workspace/workspace.selectors.js";
import { readText, writeText } from "elegant/utils/storage.js";
import { runTests, workspaceUrl } from "elegant/utils/workspace/runTests.js";

const draftKey = (slug) => `elegant.playground.v1:${slug}`;

export const loadWorkspace = (slug) => async (dispatch) => {
  dispatch(readStarter(slug));
  try {
    const response = await fetch(workspaceUrl(slug, "starter.js"));
    if (!response.ok) throw new Error(`starter.js: HTTP ${response.status}`);
    const starter = await response.text();
    dispatch(readStarterSuccess(slug, starter, readText(draftKey(slug)) ?? starter));
  } catch (error) {
    dispatch(workspaceError(slug, String(error.message ?? error)));
  }
};

export const saveDraft = (slug, code) => (dispatch) => {
  writeText(draftKey(slug), code);
  dispatch(editDraft(slug, code));
};

/** Back to the starter, with nothing said about the last run. */
export const resetWorkspace = (slug) => (dispatch, getState) => {
  const { starter } = getWorkspace(getState(), slug);
  dispatch(saveDraft(slug, starter));
  dispatch(readStarterSuccess(slug, starter, starter));
};

/** A question marks itself done the moment every test passes. */
export const runWorkspace = (slug) => async (dispatch, getState) => {
  dispatch(runTestsStart(slug));
  try {
    const { code } = getWorkspace(getState(), slug);
    const results = await runTests(slug, code, (line) => dispatch(runTestsLog(slug, line)));
    dispatch(runTestsSuccess(slug, results));
    if (results.every(({ pass }) => pass)) dispatch(setDone(slug, true));
  } catch (error) {
    dispatch(workspaceError(slug, String(error?.stack ?? error)));
  }
};
