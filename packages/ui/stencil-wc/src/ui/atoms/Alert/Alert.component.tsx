import { Component, Event, EventEmitter, Prop, h } from '@stencil/core';
import { alertCircleOutline, closeOutline, informationCircleOutline } from 'ionicons/icons';
import '../../../utils/ionic';
import { AlertVariant } from './Alert.type';

const closeButton = { icon: closeOutline, role: 'cancel', htmlAttributes: { 'aria-label': 'close' } };

/** A message over the page. Ionic moves an open toast to the end of <body>. */
@Component({
  tag: 'app-alert',
  styleUrl: 'Alert.style.css',
  shadow: true,
})
export class AppAlert {
  @Prop() variant: AlertVariant = 'info';
  @Prop() show = false;
  @Prop() message = '';

  @Event({ bubbles: false, composed: false }) closeClick: EventEmitter<void>;

  private toast?: HTMLIonToastElement;

  // An open toast is in <body>, so it would outlive this element.
  disconnectedCallback() {
    this.toast?.dismiss();
  }

  render() {
    const isError = this.variant === 'error';
    return (
      <ion-toast
        ref={(el) => (this.toast = el ?? this.toast)}
        isOpen={this.show}
        message={this.message}
        color={isError ? 'danger' : 'primary'}
        icon={isError ? alertCircleOutline : informationCircleOutline}
        buttons={[closeButton]}
        onDidDismiss={(e) => e.detail.role === 'cancel' && this.closeClick.emit()}
      ></ion-toast>
    );
  }
}
