import { fireEvent, render, screen } from "@testing-library/react";
import FilterGroup from "./FilterGroup.component";

const filterItems = [
  { id: "all", label: "All", selected: true },
  { id: "done", label: "Completed", selected: false },
];

describe("<FilterGroup />", () => {
  it("Shows every filter, with the selected one pressed", () => {
    render(<FilterGroup filterItems={filterItems} onFilterClick={vi.fn()} />);
    expect(screen.getByRole("group", { name: "Filter" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Completed" })).toHaveAttribute("aria-pressed", "false");
  });

  it("Calls onFilterClick with the id", () => {
    const onFilterClick = vi.fn();
    render(<FilterGroup filterItems={filterItems} onFilterClick={onFilterClick} />);
    fireEvent.click(screen.getByRole("button", { name: "Completed" }));
    expect(onFilterClick).toHaveBeenCalledExactlyOnceWith("done");
  });

  it("Keeps the selected filter on when it is clicked again", () => {
    const onFilterClick = vi.fn();
    render(<FilterGroup filterItems={filterItems} onFilterClick={onFilterClick} />);
    fireEvent.click(screen.getByRole("button", { name: "All" }));
    expect(onFilterClick).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "true");
  });
});
