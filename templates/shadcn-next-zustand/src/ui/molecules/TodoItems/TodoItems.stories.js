import { fn } from "storybook/test";
import TodoItems from "./TodoItems.component";

export default {
  title: "Molecules/TodoItems",
  component: TodoItems,
  args: { onToggleClick: fn(), onEditClick: fn(), onDeleteClick: fn() },
};

export const Default = {
  args: {
    todos: [
      { id: 0, text: "apple", completed: false },
      { id: 1, text: "mango", completed: true },
      { id: 2, text: "oranges", completed: false },
    ],
  },
};

export const Empty = { args: { todos: [] } };
