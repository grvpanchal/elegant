"use client";

import { useEffect } from "react";
import { getSelectedFilter } from "@/state/filters/filters.selectors";
import { getVisibleTodos } from "@/state/todo/todo.selectors";
import TodoList from "@/ui/organisms/TodoList/TodoList.component";
import { useAppStore } from "@/utils/providers/StoreProvider";

export default function TodoListContainer() {
  const selectedFilter = useAppStore(getSelectedFilter);
  const todo = useAppStore((state) => state.todo);
  const todoData = getVisibleTodos(todo, selectedFilter.id);

  const readTodo = useAppStore((state) => state.readTodo);
  const createTodo = useAppStore((state) => state.createTodo);
  const editTodo = useAppStore((state) => state.editTodo);
  const updateTodo = useAppStore((state) => state.updateTodo);
  const toggleTodo = useAppStore((state) => state.toggleTodo);
  const deleteTodo = useAppStore((state) => state.deleteTodo);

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
