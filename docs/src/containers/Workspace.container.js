import { loadWorkspace, resetWorkspace, runWorkspace, saveDraft } from "elegant/state/workspace/workspace.operations.js";
import { getWorkspace } from "elegant/state/workspace/workspace.selectors.js";
import Workspace from "elegant/ui/organisms/Workspace/Workspace.component.js";
import { connect } from "elegant/utils/connect.js";

export default connect(Workspace, {
  props: (state, { slug }) => {
    const { status, code, results, log, error } = getWorkspace(state, slug);
    return { status, code, results, log, error };
  },
  on: {
    edit: (code, { slug }) => saveDraft(slug, code),
    run: (_detail, { slug }) => runWorkspace(slug),
    restart: (_detail, { slug }) => resetWorkspace(slug),
  },
  load: ({ slug }) => loadWorkspace(slug),
});
