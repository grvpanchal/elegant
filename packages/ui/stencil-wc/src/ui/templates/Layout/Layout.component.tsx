import { Component, h } from '@stencil/core';
import '../../../utils/ionic';

/** A header that stays in place (`slot="header"`) over content that scrolls. */
@Component({
  tag: 'app-layout',
  styleUrl: 'Layout.style.css',
  shadow: true,
})
export class AppLayout {
  render() {
    return (
      <ion-app>
        <div class="ion-page">
          <slot name="header"></slot>
          <ion-content>
            <div class="container">
              <slot></slot>
            </div>
          </ion-content>
        </div>
      </ion-app>
    );
  }
}
