import { describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { h, render } from '@stencil/vitest';
import './SiteHeader.component';

describe('<app-site-header>', () => {
  it('shows the brand and asks for the other theme', async () => {
    const events = { onThemeChangeClick: vi.fn() };
    const { setProps } = await render(
      <app-site-header headerData={{ brandName: 'My Todo App', theme: 'light' }} events={events}></app-site-header>,
    );
    await expect.element(page.getByRole('heading', { name: 'My Todo App' })).toBeInTheDocument();
    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    expect(events.onThemeChangeClick).toHaveBeenCalledTimes(1);
    await setProps({ headerData: { brandName: 'My Todo App', theme: 'dark' } });
    await expect.element(page.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument();
  });
});
