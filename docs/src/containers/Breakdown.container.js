import { loadCatalog } from "elegant/state/catalog/catalog.operations.js";
import { getBreakdown } from "elegant/state/catalog/catalog.selectors.js";
import Breakdown from "elegant/ui/organisms/Breakdown/Breakdown.component.js";
import { connect } from "elegant/utils/connect.js";

export default connect(Breakdown, {
  props: (state) => ({ groups: getBreakdown(state) }),
  load: loadCatalog,
});
