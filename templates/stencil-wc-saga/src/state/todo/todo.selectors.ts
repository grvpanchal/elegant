import { SHOW_ACTIVE, SHOW_ALL, SHOW_COMPLETED } from "../filters/filters.type";

import { Todo, TodoState } from "./todo.type";

export const getVisibleTodos = (todo: TodoState, filter?: string): TodoState => {
  let visibleTodos: Todo[] = [];
  switch (filter) {
    case SHOW_ALL:
      visibleTodos = todo.todoItems;
      break;
    case SHOW_COMPLETED:
      visibleTodos = todo.todoItems.filter((t) => t.completed);
      break;
    case SHOW_ACTIVE:
      visibleTodos = todo.todoItems.filter((t) => !t.completed);
      break;
    default:
      throw new Error("Unknown filter: " + filter);
  }

  return {
    ...todo,
    todoItems: visibleTodos,
  }
};
