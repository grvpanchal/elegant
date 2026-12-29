import initialCatalogState from "elegant/state/catalog/catalog.initial.js";
import { READ_CATALOG } from "elegant/state/catalog/catalog.type.js";

export default function catalog(state = initialCatalogState, action) {
  return action.type === READ_CATALOG ? { ...state, ...action.payload } : state;
}
