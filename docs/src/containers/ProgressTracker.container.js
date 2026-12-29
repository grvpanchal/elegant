import { resetProgress } from "elegant/state/progress/progress.operations.js";
import { getDoneCount } from "elegant/state/progress/progress.selectors.js";
import ProgressTracker from "elegant/ui/molecules/ProgressTracker/ProgressTracker.component.js";
import { connect } from "elegant/utils/connect.js";

export default connect(ProgressTracker, {
  props: (state, { keys }) => ({ done: getDoneCount(state, keys) }),
  on: { clear: resetProgress },
});
