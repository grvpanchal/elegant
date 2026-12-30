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

/**
 * @typedef {object} Todo
 * @property {string} id
 * @property {string} text
 * @property {boolean} completed
 */

/**
 * @typedef {object} TodoState
 * @property {boolean} isLoading
 * @property {boolean} isActionLoading
 * @property {boolean} isContentLoading
 * @property {string} error
 * @property {Todo[]} todoItems
 * @property {Partial<Todo>} currentTodoItem The todo in the form: empty, a new one (no id yet) or one being edited.
 * @property {Todo[]} [previousStateTodoItems] The list before a toggle or a delete, kept until the API answers.
 */
