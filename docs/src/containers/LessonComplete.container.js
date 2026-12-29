import { getDoneAt, isDone } from "elegant/state/progress/progress.selectors.js";
import { getSync } from "elegant/state/sync/sync.selectors.js";
import LessonComplete from "elegant/ui/molecules/LessonComplete/LessonComplete.component.js";
import { connect } from "elegant/utils/connect.js";

export default connect(LessonComplete, {
  props: (state, { key }) => ({
    done: isDone(state, key),
    at: getDoneAt(state, key)?.toISOString() ?? "",
    synced: getSync(state).synced,
  }),
});
