import { Component, Prop, h } from '@stencil/core';
import '../../../utils/ionic';

/** Loads when it scrolls into view. */
@Component({
  tag: 'app-image',
  styleUrl: 'Image.style.css',
  shadow: true,
})
export class AppImage {
  @Prop() src!: string;
  @Prop() alt = '';

  render() {
    return <ion-img src={this.src} alt={this.alt}></ion-img>;
  }
}
