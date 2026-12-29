import { loadCatalog } from "elegant/state/catalog/catalog.operations.js";
import { getHistory } from "elegant/state/catalog/catalog.selectors.js";
import Heatmap from "elegant/ui/organisms/Heatmap/Heatmap.component.js";
import { connect } from "elegant/utils/connect.js";

export default connect(Heatmap, {
  props: (state) => ({ history: getHistory(state) }),
  load: loadCatalog,
});
