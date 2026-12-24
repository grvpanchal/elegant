import { Todo } from "./todo.type";

export const mapTodoData = (todoData: Todo[]): Todo[] => {
  return todoData;
}

export const toggleCheckedState = (payload: Todo): Todo => {
  return { ...payload, completed: !payload.completed };
}
