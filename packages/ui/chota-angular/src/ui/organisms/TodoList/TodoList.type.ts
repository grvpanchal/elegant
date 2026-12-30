import { TodoItemProps } from '../../atoms/TodoItem/TodoItem.type';

export interface TodoListData {
  isLoading: boolean;
  isActionLoading: boolean;
  isContentLoading: boolean;
  error: string;
  todoItems: TodoItemProps[];
  currentTodoItem: Pick<TodoItemProps, 'id' | 'text'>;
}
