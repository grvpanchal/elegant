import { Component, Host, Prop, h } from '@stencil/core';
import { TodoState } from '../../../state/todo/todo.type';
import { TodoListEvents } from './TodoList.type';

@Component({
  tag: 'app-todo-list',
  styleUrl: 'TodoList.style.css',
  shadow: true,
})
export class AppTodoList {
  @Prop() todoData!: TodoState;
  @Prop() events!: TodoListEvents;

  render() {
    const { todoData, events } = this;
    const editedText = todoData.currentTodoItem.text || '';
    return (
      <Host>
        <app-alert variant="error" show={!!todoData.error} message={todoData.error}></app-alert>
        <app-add-todo-form
          todoValue={editedText}
          placeholder="Add your task"
          isLoading={todoData.isActionLoading}
          buttonLabel={editedText ? 'Save' : 'Add'}
          onTodoAdd={(e) => events.onTodoCreate(e.detail)}
          onTodoUpdate={(e) => events.onTodoUpdate(e.detail)}
        ></app-add-todo-form>
        {todoData.isContentLoading ? (
          <div class="loading">
            <app-skeleton height="24px"></app-skeleton>
            <app-skeleton height="24px"></app-skeleton>
            <app-skeleton height="24px"></app-skeleton>
          </div>
        ) : (
          <app-todo-items
            todos={todoData.todoItems}
            onToggleClick={(e) => events.onTodoToggleUpdate(e.detail)}
            onEditClick={(e) => events.onTodoEdit(e.detail)}
            onDeleteClick={(e) => events.onTodoDelete(e.detail)}
          ></app-todo-items>
        )}
      </Host>
    );
  }
}
