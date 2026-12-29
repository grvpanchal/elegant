import initialWorkspaceState from "elegant/state/workspace/workspace.initial.js";
import {
  EDIT_DRAFT,
  READ_STARTER,
  READ_STARTER_SUCCESS,
  RUN_TESTS,
  RUN_TESTS_LOG,
  RUN_TESTS_SUCCESS,
  WORKSPACE_ERROR,
} from "elegant/state/workspace/workspace.type.js";

function one(state = initialWorkspaceState, action) {
  switch (action.type) {
    case READ_STARTER:
      return initialWorkspaceState;
    case READ_STARTER_SUCCESS:
      return { ...initialWorkspaceState, ...action.payload, status: "ready" };
    case EDIT_DRAFT:
      return { ...state, ...action.payload };
    case RUN_TESTS:
      return { ...state, status: "running", results: [], log: [], error: "" };
    case RUN_TESTS_LOG:
      return { ...state, log: [...state.log, action.payload] };
    case RUN_TESTS_SUCCESS:
      return { ...state, ...action.payload, status: "done" };
    case WORKSPACE_ERROR:
      return { ...state, status: "failed", error: action.error };
    default:
      return state;
  }
}

export default function workspace(state = {}, action) {
  if (!action.slug) return state;
  const next = one(state[action.slug], action);
  return next === state[action.slug] ? state : { ...state, [action.slug]: next };
}
