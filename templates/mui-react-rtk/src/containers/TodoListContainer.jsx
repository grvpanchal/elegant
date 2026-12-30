import { useDispatch, useSelector } from "react-redux";
import { getSelectedFilter } from "@/state/filters/filters.selectors";
import { createTodo, deleteTodo, editTodo, toggleTodo, updateTodo } from "@/state/todo/todo.actions";
import { getVisibleTodos } from "@/state/todo/todo.selectors";
import TodoList from "@/ui/organisms/TodoList/TodoList.component";

export default function TodoListContainer() {
  const selectedFilter = useSelector(getSelectedFilter);
  const todo = useSelector((state) => state.todo);
  const todoData = getVisibleTodos(todo, selectedFilter.id);
  const dispatch = useDispatch();

  const events = {
    onTodoCreate: (text) => dispatch(createTodo(text)),
    onTodoEdit: (todoItem) => dispatch(editTodo(todoItem)),
    onTodoUpdate: (text) => dispatch(updateTodo({ id: todo.currentTodoItem.id, text })),
    onTodoToggleUpdate: (todoItem) => dispatch(toggleTodo(todoItem)),
    onTodoDelete: (id) => dispatch(deleteTodo(id)),
  };

  return <TodoList todoData={todoData} events={events} />;
}
