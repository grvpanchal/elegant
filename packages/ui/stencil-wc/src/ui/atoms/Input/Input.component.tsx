import { AttachInternals, Component, Event, EventEmitter, Prop, h } from '@stencil/core';
import '../../../utils/ionic';

@Component({
  tag: 'app-input',
  styleUrl: 'Input.style.css',
  shadow: true,
  formAssociated: true,
})
export class AppInput {
  @AttachInternals() internals: ElementInternals;

  @Prop() type: 'text' | 'email' | 'password' | 'search' = 'text';
  @Prop() name = '';
  /** Accessible name. The label is for screen readers; it is not drawn. */
  @Prop() label = '';
  @Prop() placeholder = '';
  @Prop() value = '';
  @Prop() disabled = false;

  @Event({ bubbles: false, composed: false }) valueChange: EventEmitter<string>;

  // An input inside a shadow root has no form, so Enter has to be passed on.
  private handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.isComposing) this.internals.form?.requestSubmit();
  };

  render() {
    return (
      <ion-input
        fill="outline"
        type={this.type}
        name={this.name}
        aria-label={this.label || this.placeholder}
        placeholder={this.placeholder}
        value={this.value}
        disabled={this.disabled}
        onIonInput={(e) => this.valueChange.emit(e.detail.value ?? '')}
        onKeyDown={this.handleKeyDown}
      ></ion-input>
    );
  }
}
