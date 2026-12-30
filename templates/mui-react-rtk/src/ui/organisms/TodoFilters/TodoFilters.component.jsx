import Stack from "@mui/material/Stack";
import FilterGroup from "@/ui/molecules/FilterGroup/FilterGroup.component";
import Skeleton from "@/ui/skeletons/Skeleton/Skeleton.component";

export default function TodoFilters({ filtersData, events }) {
  return filtersData.isContentLoading ? (
    <Stack direction="row" sx={{ gap: 1 }}>
      <Skeleton height="40px" width="100%" />
      <Skeleton height="40px" width="100%" />
      <Skeleton height="40px" width="100%" />
    </Stack>
  ) : (
    <FilterGroup filterItems={filtersData} onFilterClick={events.onTodoFilterUpdate} />
  );
}
