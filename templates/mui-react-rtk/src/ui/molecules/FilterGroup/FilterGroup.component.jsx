import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";

/** One filter is always on, so a click on that one does nothing. */
export default function FilterGroup({ filterItems, onFilterClick }) {
  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      color="primary"
      aria-label="Filter"
      value={filterItems.find(({ selected }) => selected)?.id ?? null}
      onChange={(e, id) => id !== null && onFilterClick(id)}
    >
      {filterItems.map(({ id, label }) => (
        <ToggleButton key={id} value={id} sx={{ px: 2 }}>
          {label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
