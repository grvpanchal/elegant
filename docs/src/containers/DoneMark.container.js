import { isDone } from "elegant/state/progress/progress.selectors.js";
import DoneMark from "elegant/ui/atoms/DoneMark/DoneMark.component.js";
import { connect } from "elegant/utils/connect.js";

export default connect(DoneMark, {
  props: (state, { key }) => ({ done: isDone(state, key) }),
});
