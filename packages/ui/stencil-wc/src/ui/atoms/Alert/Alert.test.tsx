import { describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { h, render } from '@stencil/vitest';
import './Alert.component';

// Ionic moves an open toast to the end of <body> and gives its text role="status".
const toast = () => document.querySelector('body > ion-toast');

describe('<app-alert>', () => {
  it('draws nothing until it is shown', async () => {
    const { setProps } = await render(<app-alert message="Saved"></app-alert>);
    expect(toast()).toBeNull();
    await setProps({ show: true });
    await expect.element(page.getByRole('status')).toHaveTextContent('Saved');
    await setProps({ show: false });
    await expect.poll(toast).toBeNull();
  });

  it('colours an error differently from an info alert', async () => {
    await render(<app-alert show={true} variant="error" message="Failed"></app-alert>);
    await expect.poll(() => toast()?.classList.contains('ion-color-danger')).toBe(true);
  });

  it('takes its message with it when it is removed', async () => {
    const { root } = await render(<app-alert show={true} message="Saved"></app-alert>);
    await expect.element(page.getByRole('status')).toHaveTextContent('Saved');
    root.remove();
    await expect.poll(toast).toBeNull();
  });

  it('closes and says so', async () => {
    const onClose = vi.fn();
    await render(<app-alert show={true} message="Saved" onCloseClick={onClose}></app-alert>);
    await page.getByRole('button', { name: 'close' }).click();
    await expect.poll(toast).toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
