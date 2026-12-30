import FilterGroup from "@/ui/molecules/FilterGroup/FilterGroup.component";
import Skeleton from "@/ui/skeletons/Skeleton/Skeleton.component";

export default function TodoFilters({ filtersData, events }) {
  return filtersData.isContentLoading ? (
    <div className="flex gap-2">
      <Skeleton height="32px" />
      <Skeleton height="32px" />
      <Skeleton height="32px" />
    </div>
  ) : (
    <FilterGroup filterItems={filtersData} onFilterClick={events.onTodoFilterUpdate} />
  );
}
