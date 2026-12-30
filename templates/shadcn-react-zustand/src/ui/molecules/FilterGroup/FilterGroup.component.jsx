"use client";

import { ToggleGroup, ToggleGroupItem } from "@/ui/shadcn/toggle-group";

/** One filter is always on, so a click on that one does nothing. */
export default function FilterGroup({ filterItems, onFilterClick }) {
  return (
    <ToggleGroup
      aria-label="Filter"
      variant="outline"
      spacing={0}
      value={filterItems.filter(({ selected }) => selected).map(({ id }) => id)}
      onValueChange={([id]) => id !== undefined && onFilterClick(id)}
    >
      {filterItems.map(({ id, label }) => (
        <ToggleGroupItem key={id} value={id}>
          {label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
