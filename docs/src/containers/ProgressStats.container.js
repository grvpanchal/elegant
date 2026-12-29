import { loadCatalog } from "elegant/state/catalog/catalog.operations.js";
import { getStats } from "elegant/state/catalog/catalog.selectors.js";
import ProgressStats from "elegant/ui/organisms/ProgressStats/ProgressStats.component.js";
import { connect } from "elegant/utils/connect.js";

export default connect(ProgressStats, {
  props: (state) => ({ stats: getStats(state) }),
  load: loadCatalog,
});
