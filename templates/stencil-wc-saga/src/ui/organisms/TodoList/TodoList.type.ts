import { Todo } from '../../atoms/TodoItem/TodoItem.type';

export interface TodoListData {
  isActionLoading: boolean;
  isContentLoading: boolean;
  error: string;
  todoItems: Todo[];
  currentTodoItem: Partial<Todo>;
}

export interface TodoListEvents {
  onTodoCreate: (text: string) => void;
  onTodoEdit: (todo: Todo) => void;
  onTodoUpdate: (text: string) => void;
  onTodoToggleUpdate: (todo: Todo) => void;
  onTodoDelete: (id: string) => void;
}
