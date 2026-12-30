import { fireEvent, render, screen } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { getSelectedFilter } from "@/state/filters/filters.selectors";
import rootReducer from "@/state/rootReducer";
import TodoFiltersContainer from "./TodoFiltersContainer";

describe("<TodoFiltersContainer />", () => {
  it("Shows the store's filters and selects the one that is clicked", () => {
    const store = configureStore({ reducer: rootReducer });
    render(<Provider store={store}><TodoFiltersContainer /></Provider>);
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["All", "Completed", "Active"]);
    fireEvent.click(screen.getByRole("button", { name: "Completed" }));
    expect(getSelectedFilter(store.getState()).id).toBe("SHOW_COMPLETED");
    expect(screen.getByRole("button", { name: "Completed" })).toHaveAttribute("aria-pressed", "true");
  });
});
