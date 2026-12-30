import { AttachInternals, Component, Prop, h } from '@stencil/core';
import '../../../utils/ionic';
import { ButtonType, ButtonVariant } from './Button.type';

/**
 * Listen with `onClick`: a click crosses the shadow root by itself, so there is
 * no custom event. `type="submit"` submits the form the element sits in, which
 * an <ion-button> inside a shadow root cannot find.
 */
@Component({
  tag: 'app-button',
  styleUrl: 'Button.style.css',
  shadow: true,
  formAssociated: true,
})
export class AppButton {
  @AttachInternals() internals: ElementInternals;

  @Prop() variant: ButtonVariant = 'solid';
  @Prop() type: ButtonType = 'button';
  @Prop() isLoading = false;

  private handleClick = () => {
    if (this.type === 'submit') this.internals.form?.requestSubmit();
  };

  render() {
    return (
      <ion-button
        fill={this.variant}
        disabled={this.isLoading}
        aria-label={this.isLoading ? 'Loading' : undefined}
        onClick={this.handleClick}
      >
        {this.isLoading ? <app-loader size="20px"></app-loader> : <slot></slot>}
      </ion-button>
    );
  }
}
