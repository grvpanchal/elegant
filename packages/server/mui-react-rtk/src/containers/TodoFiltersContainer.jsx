import { useDispatch, useSelector } from "react-redux";
import { setVisibilityFilter } from "@/state/filters/filters.action";
import TodoFilters from "@/ui/organisms/TodoFilters/TodoFilters.component";

export default function TodoFiltersContainer() {
  const filtersData = useSelector((state) => state.filters);
  const dispatch = useDispatch();

  return <TodoFilters filtersData={filtersData} events={{ onTodoFilterUpdate: (id) => dispatch(setVisibilityFilter(id)) }} />;
}
