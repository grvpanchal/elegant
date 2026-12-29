import { getDoneCount, isDone } from "elegant/state/progress/progress.selectors.js";
import ContinueLink from "elegant/ui/molecules/ContinueLink/ContinueLink.component.js";
import { connect } from "elegant/utils/connect.js";

export default connect(ContinueLink, {
  props: (state, { lessons }) => {
    const keys = lessons.map(({ key }) => key);
    return { done: getDoneCount(state, keys), next: keys.find((key) => !isDone(state, key)) ?? "" };
  },
});
