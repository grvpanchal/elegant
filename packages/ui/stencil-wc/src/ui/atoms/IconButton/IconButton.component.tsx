import { Component, Prop, h } from '@stencil/core';
import '../../../utils/ionic';

/** Listen with `onClick`. */
@Component({
  tag: 'app-icon-button',
  styleUrl: 'IconButton.style.css',
  shadow: true,
})
export class AppIconButton {
  /** An icon imported from `ionicons/icons`. */
  @Prop() icon!: string;
  @Prop() alt!: string;
  /** An Ionic colour name: primary, medium, danger and so on. */
  @Prop() color = 'medium';

  render() {
    return (
      <ion-button fill="clear" shape="round" color={this.color} aria-label={this.alt}>
        <ion-icon slot="icon-only" icon={this.icon} aria-hidden="true"></ion-icon>
      </ion-button>
    );
  }
}
