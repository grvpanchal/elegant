import { setDone } from "elegant/state/progress/progress.operations.js";
import { isDone } from "elegant/state/progress/progress.selectors.js";
import ProgressCheck from "elegant/ui/atoms/ProgressCheck/ProgressCheck.component.js";
import { connect } from "elegant/utils/connect.js";

export default connect(ProgressCheck, {
  props: (state, { key }) => ({ done: isDone(state, key) }),
  on: { toggle: ({ key, done }) => setDone(key, done) },
});
