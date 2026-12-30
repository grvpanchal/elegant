import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HomePage from "./page";
import Providers from "./providers";

// The whole app on its real store, whose API is localStorage behind short waits.
describe("<HomePage />", () => {
  it("Adds, completes, filters, edits and deletes a todo, and changes the theme", { timeout: 20_000 }, async () => {
    const user = userEvent.setup();
    const todos = () => screen.queryAllByRole("listitem").map((item) => item.textContent);
    const field = () => screen.getByRole("textbox", { name: "Add your task" });
    const ready = () => waitFor(() => expect(field()).toBeEnabled(), { timeout: 5000 });
    render(<Providers><HomePage /></Providers>);
    expect(document.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(3);
    await screen.findByText("Nothing to display here. Carry on.", {}, { timeout: 5000 });

    for (const text of ["Buy milk", "Read"]) {
      await ready();
      await user.type(field(), text);
      await user.click(screen.getByRole("button", { name: "Add" }));
      await screen.findByRole("checkbox", { name: text }, { timeout: 5000 });
    }
    expect(todos()).toEqual(["Buy milk", "Read"]);

    await user.click(screen.getByRole("checkbox", { name: "Buy milk" }));
    expect(screen.getByRole("checkbox", { name: "Buy milk" })).toBeChecked();
    const filters = within(screen.getByRole("group", { name: "Filter" }));
    await user.click(filters.getByRole("button", { name: "Completed" }));
    expect(todos()).toEqual(["Buy milk"]);
    await user.click(filters.getByRole("button", { name: "Active" }));
    expect(todos()).toEqual(["Read"]);
    await user.click(filters.getByRole("button", { name: "All" }));

    await ready();
    await user.click(screen.getByRole("button", { name: "edit Read" }));
    await user.clear(field());
    await user.type(field(), "Read a book");
    await user.click(screen.getByRole("button", { name: "Save" }));
    await screen.findByRole("checkbox", { name: "Read a book" }, { timeout: 5000 });

    await ready();
    await user.click(screen.getByRole("button", { name: "remove Buy milk" }));
    await waitFor(() => expect(todos()).toEqual(["Read a book"]));

    await user.click(screen.getByRole("button", { name: "Switch to dark theme" }));
    expect(document.body).toHaveClass("dark");
  });
});
