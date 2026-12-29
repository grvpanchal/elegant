import { loadCatalog } from "elegant/state/catalog/catalog.operations.js";
import { getCourseRows, getPlanRows } from "elegant/state/catalog/catalog.selectors.js";
import ProgressRows from "elegant/ui/organisms/ProgressRows/ProgressRows.component.js";
import { connect } from "elegant/utils/connect.js";

const ROWS = { courses: getCourseRows, plans: getPlanRows };

export default connect(ProgressRows, {
  props: (state, { kind }) => ({ rows: ROWS[kind](state) }),
  load: loadCatalog,
});
