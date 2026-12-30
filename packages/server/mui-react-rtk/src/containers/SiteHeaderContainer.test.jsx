import { fireEvent, render, screen } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import rootReducer from "@/state/rootReducer";
import SiteHeaderContainer from "./SiteHeaderContainer";

describe("<SiteHeaderContainer />", () => {
  it("Changes the theme in the store, there and back", () => {
    const store = configureStore({ reducer: rootReducer });
    render(<Provider store={store}><SiteHeaderContainer /></Provider>);
    expect(screen.getByRole("heading", { name: "Todo App" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Switch to dark theme" }));
    expect(store.getState().config.theme).toBe("dark");
    fireEvent.click(screen.getByRole("button", { name: "Switch to light theme" }));
    expect(store.getState().config.theme).toBe("light");
  });
});
