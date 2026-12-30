import { fireEvent, render, screen } from "@testing-library/react";
import TodoItems from "./TodoItems.component";

const todos = [
  { id: 1, text: "Buy milk", completed: false },
  { id: 2, text: "Read", completed: true },
];

const setup = (props) => {
  const events = { onToggleClick: vi.fn(), onEditClick: vi.fn(), onDeleteClick: vi.fn() };
  render(<TodoItems todos={todos} {...events} {...props} />);
  return events;
};

describe("<TodoItems />", () => {
  it("Lists every todo", () => {
    setup();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it.each([[[]], [undefined], [null]])("Says that there is nothing when todos is %j", (empty) => {
    setup({ todos: empty });
    expect(screen.getByText("Nothing to display here. Carry on.")).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("Gives toggle and edit the todo, and delete its id", () => {
    const events = setup();
    fireEvent.click(screen.getByRole("checkbox", { name: "Read" }));
    fireEvent.click(screen.getByRole("button", { name: "edit Read" }));
    fireEvent.click(screen.getByRole("button", { name: "remove Read" }));
    expect(events.onToggleClick).toHaveBeenCalledExactlyOnceWith(todos[1]);
    expect(events.onEditClick).toHaveBeenCalledExactlyOnceWith(todos[1]);
    expect(events.onDeleteClick).toHaveBeenCalledExactlyOnceWith(2);
  });
});
