export const CREATE_TODO = "CREATE_TODO";
export const CREATE_TODO_SUCCESS = "CREATE_TODO_SUCCESS";
export const CREATE_TODO_ERROR = "CREATE_TODO_ERROR";
export const READ_TODO = "READ_TODO";
export const READ_TODO_SUCCESS = "READ_TODO_SUCCESS";
export const READ_TODO_ERROR = "READ_TODO_ERROR";
export const EDIT_TODO = "EDIT_TODO";
export const UPDATE_TODO = "UPDATE_TODO";
export const UPDATE_TODO_SUCCESS = "UPDATE_TODO_SUCCESS";
export const UPDATE_TODO_ERROR = "UPDATE_TODO_ERROR";
export const TOGGLE_TODO = "TOGGLE_TODO";
export const TOGGLE_TODO_SUCCESS = "TOGGLE_TODO_SUCCESS";
export const TOGGLE_TODO_ERROR = "TOGGLE_TODO_ERROR";
export const DELETE_TODO = "DELETE_TODO";
export const DELETE_TODO_SUCCESS = "DELETE_TODO_SUCCESS";
export const DELETE_TODO_ERROR = "DELETE_TODO_ERROR";

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

/** The todo in the form: empty, a draft being created (no id yet) or one being edited. */
export type CurrentTodo = Partial<Todo>;

export interface TodoState {
  isLoading: boolean;
  isActionLoading: boolean;
  isContentLoading: boolean;
  error: string;
  todoItems: Todo[];
  currentTodoItem: CurrentTodo;
  /** The list before an optimistic toggle or delete, kept until the API answers. */
  previousStateTodoItems?: Todo[];
}

export interface TodoAction {
  type: string;
  payload?: any;
  error?: string;
}
