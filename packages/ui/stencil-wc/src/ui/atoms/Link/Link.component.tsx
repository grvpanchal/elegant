import { Component, Prop, h } from '@stencil/core';
import '../../../utils/ionic';

@Component({
  tag: 'app-link',
  styleUrl: 'Link.style.css',
  shadow: true,
})
export class AppLink {
  @Prop() href!: string;
  @Prop() target?: string;

  render() {
    return (
      <ion-router-link href={this.href} target={this.target}>
        <slot></slot>
      </ion-router-link>
    );
  }
}
