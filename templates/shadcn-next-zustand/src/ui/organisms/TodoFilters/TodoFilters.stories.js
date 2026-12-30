import { fn } from "storybook/test";
import TodoFilters from "./TodoFilters.component";

export default { title: "Organisms/TodoFilters", component: TodoFilters, args: { events: { onTodoFilterUpdate: fn() } } };

export const Default = {
  args: {
    filtersData: [
      { id: "SHOW_ALL", label: "All", selected: true },
      { id: "SHOW_COMPLETED", label: "Completed", selected: false },
      { id: "SHOW_ACTIVE", label: "Active", selected: false },
    ],
  },
};

export const Empty = { args: { filtersData: [] } };

export const Loading = { args: { filtersData: { isContentLoading: true } } };
