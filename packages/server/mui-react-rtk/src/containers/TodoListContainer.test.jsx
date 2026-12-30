import { fireEvent, render, screen } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import rootReducer from "@/state/rootReducer";
import initialTodoState from "@/state/todo/todo.initial";
import TodoListContainer from "./TodoListContainer";

const todoItem = { id: "a", text: "Buy milk", completed: false };

const setup = (todo) => {
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: { todo: { ...initialTodoState, todoItems: [todoItem], ...todo } },
  });
  render(<Provider store={store}><TodoListContainer /></Provider>);
  return () => store.getState().todo.todoItems;
};

const submit = (value) => {
  fireEvent.change(screen.getByRole("textbox"), { target: { value } });
  fireEvent.submit(screen.getByRole("textbox").closest("form"));
};

describe("<TodoListContainer />", () => {
  it("Creates a todo", () => {
    const todos = setup();
    submit("Read");
    expect(todos().map(({ text }) => text)).toEqual(["Buy milk", "Read"]);
  });

  it("Saves the todo that is being edited", () => {
    const todos = setup();
    fireEvent.click(screen.getByRole("button", { name: "edit Buy milk" }));
    expect(screen.getByRole("textbox")).toHaveValue("Buy milk");
    submit("Buy bread");
    expect(todos()).toEqual([{ ...todoItem, text: "Buy bread" }]);
  });

  it("Toggles and deletes a todo", () => {
    const todos = setup();
    fireEvent.click(screen.getByRole("checkbox", { name: "Buy milk" }));
    expect(todos()).toEqual([{ ...todoItem, completed: true }]);
    fireEvent.click(screen.getByRole("button", { name: "remove Buy milk" }));
    expect(todos()).toEqual([]);
  });

  it("Shows the store's error", () => {
    setup({ error: "Failed to load" });
    expect(screen.getByRole("alert")).toHaveTextContent("Failed to load");
  });
});
