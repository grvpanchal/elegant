import {
  CREATE_TODO,
  CREATE_TODO_ERROR,
  CREATE_TODO_SUCCESS,
  DELETE_TODO,
  DELETE_TODO_ERROR,
  DELETE_TODO_SUCCESS,
  EDIT_TODO,
  READ_TODO,
  READ_TODO_ERROR,
  READ_TODO_SUCCESS,
  Todo,
  TodoAction,
  TOGGLE_TODO,
  TOGGLE_TODO_ERROR,
  TOGGLE_TODO_SUCCESS,
  UPDATE_TODO,
  UPDATE_TODO_ERROR,
  UPDATE_TODO_SUCCESS,
} from "./todo.type";

export const createTodo = (text: string): TodoAction => ({
  type: CREATE_TODO,
  payload: {
    text,
    completed: false,
  },
});

export const createTodoSuccess = (payload: Todo): TodoAction => ({
  type: CREATE_TODO_SUCCESS,
  payload,
});

export const createTodoError = (error: string): TodoAction => ({
  type: CREATE_TODO_ERROR,
  error,
});

export const readTodo = (): TodoAction => ({
  type: READ_TODO,
});
export const readTodoSuccess = (payload: Todo[]): TodoAction => ({
  type: READ_TODO_SUCCESS,
  payload,
});
export const readTodoError = (error: string): TodoAction => ({
  type: READ_TODO_ERROR,
  error,
});

export const editTodo = (payload: Todo): TodoAction => ({
  type: EDIT_TODO,
  payload,
});

export const updateTodo = (payload: Pick<Todo, "id" | "text">): TodoAction => ({
  type: UPDATE_TODO,
  payload,
});
export const updateTodoSuccess = (payload: Pick<Todo, "id" | "text">): TodoAction => ({
  type: UPDATE_TODO_SUCCESS,
  payload,
});

export const updateTodoError = (error: string): TodoAction => ({
  type: UPDATE_TODO_ERROR,
  error,
});

export const toggleTodo = (payload: Todo): TodoAction => ({
  type: TOGGLE_TODO,
  payload,
});
export const toggleTodoSuccess = (): TodoAction => ({
  type: TOGGLE_TODO_SUCCESS,
});
export const toggleTodoError = (payload: Todo[], error: string): TodoAction => ({
  type: TOGGLE_TODO_ERROR,
  payload,
  error,
});

export const deleteTodo = (id: string): TodoAction => ({
  type: DELETE_TODO,
  payload: { id },
});

export const deleteTodoSuccess = (): TodoAction => ({
  type: DELETE_TODO_SUCCESS,
});

export const deleteTodoError = (payload: Todo[], error: string): TodoAction => ({
  type: DELETE_TODO_ERROR,
  payload,
  error,
});
