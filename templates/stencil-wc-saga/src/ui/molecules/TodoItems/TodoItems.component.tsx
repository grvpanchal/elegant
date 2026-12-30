import { Component, Event, EventEmitter, Prop, h } from '@stencil/core';
import { Todo } from '../../atoms/TodoItem/TodoItem.type';
import '../../../utils/ionic';

@Component({
  tag: 'app-todo-items',
  styleUrl: 'TodoItems.style.css',
  shadow: true,
})
export class AppTodoItems {
  @Prop() todos: Todo[] = [];

  @Event({ bubbles: false, composed: false }) toggleClick: EventEmitter<Todo>;
  @Event({ bubbles: false, composed: false }) editClick: EventEmitter<Todo>;
  @Event({ bubbles: false, composed: false }) deleteClick: EventEmitter<string>;

  render() {
    if (!this.todos.length) {
      return <p class="empty">Nothing to display here. Carry on.</p>;
    }
    return (
      <ion-list>
        {this.todos.map((todo) => (
          <app-todo-item
            key={todo.id}
            role="listitem"
            text={todo.text}
            completed={todo.completed}
            onToggleClick={() => this.toggleClick.emit(todo)}
            onEditClick={() => this.editClick.emit(todo)}
            onDeleteClick={() => this.deleteClick.emit(todo.id)}
          ></app-todo-item>
        ))}
      </ion-list>
    );
  }
}
