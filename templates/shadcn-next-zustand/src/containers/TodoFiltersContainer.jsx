"use client";

import TodoFilters from "@/ui/organisms/TodoFilters/TodoFilters.component";
import { useAppStore } from "@/utils/providers/StoreProvider";

export default function TodoFiltersContainer() {
  const filtersData = useAppStore((state) => state.filters);
  const setVisibilityFilter = useAppStore((state) => state.setVisibilityFilter);

  return <TodoFilters filtersData={filtersData} events={{ onTodoFilterUpdate: setVisibilityFilter }} />;
}
