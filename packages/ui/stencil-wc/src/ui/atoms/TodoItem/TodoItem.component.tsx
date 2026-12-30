import { Component, Event, EventEmitter, Prop, h } from '@stencil/core';
import { createOutline, trashOutline } from 'ionicons/icons';
import '../../../utils/ionic';

@Component({
  tag: 'app-todo-item',
  styleUrl: 'TodoItem.style.css',
  shadow: true,
})
export class AppTodoItem {
  @Prop() text = '';
  @Prop() completed = false;

  // Not bubbling and not composed: TodoItems listens on each item and emits an
  // event of the same name with the todo in it. A composed event also fires on
  // every shadow host it crosses, so this one would arrive there too, empty.
  @Event({ bubbles: false, composed: false }) toggleClick: EventEmitter<void>;
  @Event({ bubbles: false, composed: false }) editClick: EventEmitter<void>;
  @Event({ bubbles: false, composed: false }) deleteClick: EventEmitter<void>;

  render() {
    return (
      <ion-item>
        <ion-checkbox
          justify="start"
          labelPlacement="end"
          checked={this.completed}
          onIonChange={() => this.toggleClick.emit()}
        >
          <span class={{ text: true, completed: this.completed }}>{this.text}</span>
        </ion-checkbox>
        <div slot="end" class="actions">
          <app-icon-button alt={`edit ${this.text}`} icon={createOutline} onClick={() => this.editClick.emit()}></app-icon-button>
          <app-icon-button alt={`remove ${this.text}`} icon={trashOutline} color="danger" onClick={() => this.deleteClick.emit()}></app-icon-button>
        </div>
      </ion-item>
    );
  }
}
