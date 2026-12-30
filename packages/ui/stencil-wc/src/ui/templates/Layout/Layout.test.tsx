import { describe, expect, it } from 'vitest';
import { h, render } from '@stencil/vitest';
import './Layout.component';

describe('<app-layout>', () => {
  it('keeps the header out of the content that scrolls', async () => {
    const { root } = await render(
      <app-layout>
        <header slot="header">Header</header>
        <p>Page</p>
      </app-layout>,
    );
    const textIn = (slot: string) =>
      root.shadowRoot!.querySelector<HTMLSlotElement>(slot)!.assignedElements().map((el) => el.textContent);
    expect(textIn('ion-content slot')).toEqual(['Page']);
    expect(textIn('slot[name="header"]')).toEqual(['Header']);
  });
});
