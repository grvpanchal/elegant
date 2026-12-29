import {
  EDIT_DRAFT,
  READ_STARTER,
  READ_STARTER_SUCCESS,
  RUN_TESTS,
  RUN_TESTS_LOG,
  RUN_TESTS_SUCCESS,
  WORKSPACE_ERROR,
} from "elegant/state/workspace/workspace.type.js";

export const readStarter = (slug) => ({ type: READ_STARTER, slug });
export const readStarterSuccess = (slug, starter, code) => ({ type: READ_STARTER_SUCCESS, slug, payload: { starter, code } });
export const editDraft = (slug, code) => ({ type: EDIT_DRAFT, slug, payload: { code } });
export const runTestsStart = (slug) => ({ type: RUN_TESTS, slug });
export const runTestsLog = (slug, line) => ({ type: RUN_TESTS_LOG, slug, payload: line });
export const runTestsSuccess = (slug, results) => ({ type: RUN_TESTS_SUCCESS, slug, payload: { results } });
export const workspaceError = (slug, error) => ({ type: WORKSPACE_ERROR, slug, error });
