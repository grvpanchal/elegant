import { Component, State, h } from '@stencil/core';
import store from '../state';
import { getSelectedFilter } from '../state/filters/filters.selectors';
import { createTodo, deleteTodo, editTodo, readTodo, toggleTodo, updateTodo } from '../state/todo/todo.actions';
import { getVisibleTodos } from '../state/todo/todo.selectors';
import { Todo, TodoState } from '../state/todo/todo.type';
import connect from '../utils/connect';

@Component({ tag: 'todo-list-container' })
export class TodoListContainer {
  @State() todoData: TodoState;

  private disconnect: () => void;

  private events = {
    onTodoCreate: (text: string) => store.dispatch(createTodo(text)),
    onTodoEdit: (todo: Todo) => store.dispatch(editTodo(todo)),
    onTodoUpdate: (text: string) =>
      store.dispatch(updateTodo({ id: this.todoData.currentTodoItem.id as string, text })),
    onTodoToggleUpdate: (todo: Todo) => store.dispatch(toggleTodo(todo)),
    onTodoDelete: (id: string) => store.dispatch(deleteTodo(id)),
  };

  connectedCallback() {
    this.disconnect = connect((state) => {
      this.todoData = getVisibleTodos(state.todo, getSelectedFilter(state)?.id);
    });
    store.dispatch(readTodo());
  }

  disconnectedCallback() {
    this.disconnect();
  }

  render() {
    return <app-todo-list todoData={this.todoData} events={this.events}></app-todo-list>;
  }
}
