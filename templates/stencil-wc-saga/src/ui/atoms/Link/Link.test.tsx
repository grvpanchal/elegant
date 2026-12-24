import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { h, render } from '@stencil/vitest';
import './Link.component';

describe('<app-link>', () => {
  it('links to its address', async () => {
    const { root } = await render(<app-link href="#about" target="_blank">About</app-link>);
    await expect.element(page.getByText('About')).toBeInTheDocument();
    const link = root.shadowRoot!.querySelector('ion-router-link')!.shadowRoot!.querySelector('a')!;
    expect(link).toEqualAttribute('href', '#about');
    expect(link).toEqualAttribute('target', '_blank');
  });
});
