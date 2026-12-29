import initialWorkspaceState from "elegant/state/workspace/workspace.initial.js";

export const getWorkspace = (state, slug) => state.workspace[slug] ?? initialWorkspaceState;
