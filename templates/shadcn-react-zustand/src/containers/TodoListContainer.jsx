import { useEffect } from "react";
import useStore from "@/state";
import { getSelectedFilter } from "@/state/filters/filters.selectors";
import { getVisibleTodos } from "@/state/todo/todo.selectors";
import TodoList from "@/ui/organisms/TodoList/TodoList.component";

export default function TodoListContainer() {
  const selectedFilter = useStore(getSelectedFilter);
  const todo = useStore((state) => state.todo);
  const todoData = getVisibleTodos(todo, selectedFilter.id);

  const readTodo = useStore((state) => state.readTodo);
  const createTodo = useStore((state) => state.createTodo);
  const editTodo = useStore((state) => state.editTodo);
  const updateTodo = useStore((state) => state.updateTodo);
  const toggleTodo = useStore((state) => state.toggleTodo);
  const deleteTodo = useStore((state) => state.deleteTodo);

  useEffect(() => {
    readTodo();
  }, [readTodo]);

  const events = {
    onTodoCreate: createTodo,
    onTodoEdit: editTodo,
    onTodoUpdate: (text) => updateTodo({ id: todo.currentTodoItem.id, text }),
    onTodoToggleUpdate: toggleTodo,
    onTodoDelete: deleteTodo,
  };

  return <TodoList todoData={todoData} events={events} />;
}
