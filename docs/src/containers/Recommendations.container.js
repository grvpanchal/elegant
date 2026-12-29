import { loadCatalog } from "elegant/state/catalog/catalog.operations.js";
import { getRecommendations } from "elegant/state/catalog/catalog.selectors.js";
import Recommendations from "elegant/ui/organisms/Recommendations/Recommendations.component.js";
import { connect } from "elegant/utils/connect.js";

export default connect(Recommendations, {
  props: (state) => ({ suggestion: getRecommendations(state) }),
  load: loadCatalog,
});
