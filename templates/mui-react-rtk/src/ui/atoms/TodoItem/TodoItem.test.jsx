import { fireEvent, render, screen } from "@testing-library/react";
import TodoItem from "./TodoItem.component";

const setup = (props) => {
  const events = { onToggleClick: vi.fn(), onEditClick: vi.fn(), onDeleteClick: vi.fn() };
  render(<ul><TodoItem id={1} text="Buy milk" completed={false} {...events} {...props} /></ul>);
  return events;
};

describe("<TodoItem />", () => {
  it("Is a list item with its text", () => {
    setup();
    expect(screen.getByRole("listitem")).toHaveTextContent("Buy milk");
  });

  it("Names the checkbox after the todo", () => {
    setup({ completed: true });
    expect(screen.getByRole("checkbox", { name: "Buy milk" })).toBeChecked();
  });

  it("Strikes the text through only when it is completed", () => {
    setup({ completed: true });
    expect(screen.getByText("Buy milk")).toHaveStyle({ textDecoration: "line-through" });
  });

  it("Does not strike an open todo through", () => {
    setup();
    expect(screen.getByRole("checkbox")).not.toBeChecked();
    expect(screen.getByText("Buy milk")).not.toHaveStyle({ textDecoration: "line-through" });
  });

  it.each([
    ["checkbox", "Buy milk", "onToggleClick"],
    ["button", "edit Buy milk", "onEditClick"],
    ["button", "remove Buy milk", "onDeleteClick"],
  ])("A click on the %s %s calls only %s", (role, name, called) => {
    const events = setup();
    fireEvent.click(screen.getByRole(role, { name }));
    for (const [event, handler] of Object.entries(events)) expect(handler).toHaveBeenCalledTimes(event === called ? 1 : 0);
  });

  it("Toggles from its label too", () => {
    const { onToggleClick } = setup();
    fireEvent.click(screen.getByText("Buy milk"));
    expect(onToggleClick).toHaveBeenCalledTimes(1);
  });
});
