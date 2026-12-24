import { describe, expect, it } from 'vitest';
import { h, render } from '@stencil/vitest';
import './Loader.component';

describe('<app-loader>', () => {
  it('takes its size, and its colour from the text around it', async () => {
    const { root } = await render(<app-loader size="20px" style={{ color: 'rgb(255, 0, 0)' }}></app-loader>);
    const { width, height, color } = getComputedStyle(root.shadowRoot!.querySelector('ion-spinner')!);
    expect([width, height, color]).toEqual(['20px', '20px', 'rgb(255, 0, 0)']);
  });
});
