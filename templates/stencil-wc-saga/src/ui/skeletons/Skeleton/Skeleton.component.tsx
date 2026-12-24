import { Component, Prop, h } from '@stencil/core';
import '../../../utils/ionic';

@Component({
  tag: 'app-skeleton',
  styleUrl: 'Skeleton.style.css',
  shadow: true,
})
export class AppSkeleton {
  @Prop() variant: 'text' | 'circle' = 'text';
  @Prop() height?: string;
  @Prop() width?: string;

  render() {
    return (
      <ion-skeleton-text
        animated
        aria-hidden="true"
        class={this.variant}
        style={{ height: this.height, width: this.width }}
      ></ion-skeleton-text>
    );
  }
}
