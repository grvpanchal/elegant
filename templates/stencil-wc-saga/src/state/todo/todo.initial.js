/** @type {import("./todo.type").TodoState} */
const intialTodoState = {
  isLoading: false,
  isActionLoading: false,
  isContentLoading: false,
  error: '',
  todoItems: [],
  currentTodoItem: {
    text: '',
    id: ''
  }
};

export default intialTodoState;
