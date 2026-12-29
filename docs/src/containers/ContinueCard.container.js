import { loadCatalog } from "elegant/state/catalog/catalog.operations.js";
import { getContinue } from "elegant/state/catalog/catalog.selectors.js";
import ContinueCard from "elegant/ui/organisms/ContinueCard/ContinueCard.component.js";
import { connect } from "elegant/utils/connect.js";

export default connect(ContinueCard, {
  props: (state) => ({ progress: getContinue(state) }),
  load: loadCatalog,
});
