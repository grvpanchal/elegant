import { Component, Event, EventEmitter, Prop, State, Watch, h } from '@stencil/core';

@Component({
  tag: 'app-add-todo-form',
  styleUrl: 'AddTodoForm.style.css',
  shadow: true,
})
export class AppAddTodoForm {
  /** The text of the todo being edited. Empty means the form adds a new one. */
  @Prop() todoValue = '';
  @Prop() placeholder = '';
  @Prop() isLoading = false;
  @Prop() buttonLabel = 'Add';

  @State() inputValue = '';

  @Event({ bubbles: false, composed: false }) todoAdd: EventEmitter<string>;
  @Event({ bubbles: false, composed: false }) todoUpdate: EventEmitter<string>;

  @Watch('todoValue')
  todoValueChanged(todoValue: string) {
    this.inputValue = todoValue;
  }

  componentWillLoad() {
    this.inputValue = this.todoValue;
  }

  private handleSubmit = (e: Event) => {
    e.preventDefault();
    const { inputValue } = this;
    if (this.isLoading || !inputValue.trim()) return;
    this.inputValue = '';
    (this.todoValue ? this.todoUpdate : this.todoAdd).emit(inputValue);
  };

  render() {
    return (
      <form onSubmit={this.handleSubmit}>
        <app-input
          value={this.inputValue}
          disabled={this.isLoading}
          placeholder={this.placeholder}
          onValueChange={(e) => (this.inputValue = e.detail)}
        ></app-input>
        <app-button type="submit" isLoading={this.isLoading}>
          {this.buttonLabel}
        </app-button>
      </form>
    );
  }
}
