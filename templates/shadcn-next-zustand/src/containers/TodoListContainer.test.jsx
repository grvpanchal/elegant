import { fireEvent, render, screen } from "@testing-library/react";
import initialFiltersState from "@/state/filters/filters.initial";
import initialTodoState from "@/state/todo/todo.initial";
import { useAppStore } from "@/utils/providers/StoreProvider";
import TodoListContainer from "./TodoListContainer";

vi.mock("@/utils/providers/StoreProvider", () => ({ useAppStore: vi.fn() }));

const todoItem = { id: 1, text: "Buy milk", completed: false };

const setup = (todo) => {
  const actions = Object.fromEntries(
    ["readTodo", "createTodo", "editTodo", "updateTodo", "toggleTodo", "deleteTodo"].map((name) => [name, vi.fn()]),
  );
  const state = { todo: { ...initialTodoState, todoItems: [todoItem], ...todo }, filters: initialFiltersState, ...actions };
  useAppStore.mockImplementation((selector) => selector(state));
  render(<TodoListContainer />);
  return actions;
};

const submit = (value) => {
  fireEvent.change(screen.getByRole("textbox"), { target: { value } });
  fireEvent.submit(screen.getByRole("textbox").closest("form"));
};

describe("<TodoListContainer />", () => {
  it("Reads the todos once, when it appears", () => {
    expect(setup().readTodo).toHaveBeenCalledTimes(1);
  });

  it("Creates a todo", () => {
    const { createTodo } = setup();
    submit("Read");
    expect(createTodo).toHaveBeenCalledExactlyOnceWith("Read");
  });

  it("Saves the todo that is being edited", () => {
    const { updateTodo, createTodo } = setup({ currentTodoItem: todoItem });
    submit("Buy bread");
    expect(updateTodo).toHaveBeenCalledExactlyOnceWith({ id: 1, text: "Buy bread" });
    expect(createTodo).not.toHaveBeenCalled();
  });

  it("Toggles, edits and deletes a todo", () => {
    const { toggleTodo, editTodo, deleteTodo } = setup();
    fireEvent.click(screen.getByRole("checkbox", { name: "Buy milk" }));
    fireEvent.click(screen.getByRole("button", { name: "edit Buy milk" }));
    fireEvent.click(screen.getByRole("button", { name: "remove Buy milk" }));
    expect(toggleTodo).toHaveBeenCalledExactlyOnceWith(todoItem);
    expect(editTodo).toHaveBeenCalledExactlyOnceWith(todoItem);
    expect(deleteTodo).toHaveBeenCalledExactlyOnceWith(1);
  });

  it("Shows the store's error", () => {
    setup({ error: "Failed to load" });
    expect(screen.getByRole("alert")).toHaveTextContent("Failed to load");
  });
});
