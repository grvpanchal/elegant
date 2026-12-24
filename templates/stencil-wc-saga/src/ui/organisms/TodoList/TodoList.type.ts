import { Todo } from '../../../state/todo/todo.type';

export interface TodoListEvents {
  onTodoCreate: (text: string) => void;
  onTodoEdit: (todo: Todo) => void;
  onTodoUpdate: (text: string) => void;
  onTodoToggleUpdate: (todo: Todo) => void;
  onTodoDelete: (id: string) => void;
}
