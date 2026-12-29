import { exportProgress } from "elegant/state/progress/progress.operations.js";
import { getEntries } from "elegant/state/progress/progress.selectors.js";
import Certificate from "elegant/ui/organisms/Certificate/Certificate.component.js";
import { connect } from "elegant/utils/connect.js";

export default connect(Certificate, {
  props: (state) => ({ entries: getEntries(state) }),
  on: { export: exportProgress },
});
