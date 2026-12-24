import { Filter } from "./filters.type";

export const getSelectedFilter = (state: { filters: Filter[] }) =>
  state.filters.find((filter) => filter.selected);
