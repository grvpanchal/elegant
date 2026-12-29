import { loadCatalog } from "elegant/state/catalog/catalog.operations.js";
import { getTermMap } from "elegant/state/catalog/catalog.selectors.js";
import TermMap from "elegant/ui/organisms/TermMap/TermMap.component.js";
import { connect } from "elegant/utils/connect.js";

export default connect(TermMap, {
  props: (state) => ({ layers: getTermMap(state) }),
  load: loadCatalog,
});
