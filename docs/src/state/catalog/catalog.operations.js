import { readCatalog } from "elegant/state/catalog/catalog.actions.js";
import { pageData } from "elegant/utils/pageData.js";

export const loadCatalog = () => (dispatch, getState) => {
  if (!getState().catalog.questions.length) dispatch(readCatalog(pageData("catalog")));
};
