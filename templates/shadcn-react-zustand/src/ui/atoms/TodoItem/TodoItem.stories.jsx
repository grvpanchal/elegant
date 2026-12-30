import { fn } from "storybook/test";
import TodoItem from "./TodoItem.component";

export default {
  title: "Atoms/TodoItem",
  component: TodoItem,
  decorators: [(Story) => <ul><Story /></ul>],
  args: { id: 1, text: "Sample Todo", onToggleClick: fn(), onEditClick: fn(), onDeleteClick: fn() },
};

export const Default = {};

export const Completed = { args: { completed: true } };
