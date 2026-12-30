import { Component, Prop, h } from '@stencil/core';
import '../../../utils/ionic';

/** Takes the colour of the text around it. */
@Component({
  tag: 'app-loader',
  styleUrl: 'Loader.style.css',
  shadow: true,
})
export class AppLoader {
  @Prop() size = '48px';

  render() {
    return <ion-spinner name="crescent" style={{ width: this.size, height: this.size }}></ion-spinner>;
  }
}
