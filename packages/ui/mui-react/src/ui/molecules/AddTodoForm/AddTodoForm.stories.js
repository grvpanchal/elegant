import { fn } from "storybook/test";
import AddTodoForm from "./AddTodoForm.component";

export default {
  title: "Molecules/AddTodoForm",
  component: AddTodoForm,
  args: { placeholder: "Add your task", onTodoAdd: fn(), onTodoUpdate: fn() },
};

export const Default = {};

export const Editing = { args: { todoValue: "Buy milk", buttonInfo: { label: "Save", variant: "primary" } } };

export const Loading = { args: { isLoading: true } };
