import { TodoState } from "./todo.type";

const initialTodoState: TodoState = {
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

export default initialTodoState;
