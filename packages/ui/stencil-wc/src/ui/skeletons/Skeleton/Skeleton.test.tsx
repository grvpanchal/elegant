import { describe, expect, it } from 'vitest';
import { h, render } from '@stencil/vitest';
import './Skeleton.component';

describe('<app-skeleton>', () => {
  it('takes a variant and a size', async () => {
    const { root } = await render(<app-skeleton variant="circle" height="64px" width="64px"></app-skeleton>);
    const shape = root.shadowRoot!.querySelector<HTMLElement>('ion-skeleton-text')!;
    expect(shape.classList.contains('circle')).toBe(true);
    expect([shape.style.height, shape.style.width]).toEqual(['64px', '64px']);
  });
});
