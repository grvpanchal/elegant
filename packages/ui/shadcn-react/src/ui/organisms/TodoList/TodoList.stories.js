import { fn } from "storybook/test";
import TodoList from "./TodoList.component";

export default {
  title: "Organisms/TodoList",
  component: TodoList,
  args: {
    events: { onTodoCreate: fn(), onTodoEdit: fn(), onTodoUpdate: fn(), onTodoToggleUpdate: fn(), onTodoDelete: fn() },
  },
};

const todoData = { todoItems: [], currentTodoItem: { id: "", text: "" } };

export const Default = {
  args: {
    todoData: {
      ...todoData,
      todoItems: [
        { id: 0, text: "apple", completed: false },
        { id: 1, text: "mango", completed: false },
        { id: 2, text: "oranges", completed: false },
      ],
    },
  },
};

export const Empty = { args: { todoData } };

export const Loading = { args: { todoData: { ...todoData, isContentLoading: true } } };

export const Error = { args: { todoData: { ...todoData, error: "Unable to load contents" } } };
