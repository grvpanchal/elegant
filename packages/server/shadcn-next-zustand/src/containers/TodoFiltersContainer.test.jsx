import { fireEvent, render, screen } from "@testing-library/react";
import initialFiltersState from "@/state/filters/filters.initial";
import { useAppStore } from "@/utils/providers/StoreProvider";
import TodoFiltersContainer from "./TodoFiltersContainer";

vi.mock("@/utils/providers/StoreProvider", () => ({ useAppStore: vi.fn() }));

describe("<TodoFiltersContainer />", () => {
  it("Shows the store's filters and sets the one that is clicked", () => {
    const setVisibilityFilter = vi.fn();
    useAppStore.mockImplementation((selector) => selector({ filters: initialFiltersState, setVisibilityFilter }));
    render(<TodoFiltersContainer />);
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["All", "Completed", "Active"]);
    fireEvent.click(screen.getByRole("button", { name: "Completed" }));
    expect(setVisibilityFilter).toHaveBeenCalledExactlyOnceWith("SHOW_COMPLETED");
  });
});
