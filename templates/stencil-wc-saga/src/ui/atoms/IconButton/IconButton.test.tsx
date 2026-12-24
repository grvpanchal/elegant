import { describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { closeOutline } from 'ionicons/icons';
import { h, render } from '@stencil/vitest';
import './IconButton.component';

describe('<app-icon-button>', () => {
  it('is named by alt and draws its icon in its colour', async () => {
    const { root } = await render(<app-icon-button icon={closeOutline} alt="close" color="danger"></app-icon-button>);
    await expect.element(page.getByRole('button', { name: 'close' })).toBeInTheDocument();
    expect(root.shadowRoot!.querySelector('ion-button')).toHaveClass('ion-color-danger');
    await expect.poll(() => root.shadowRoot!.querySelector('ion-icon')!.shadowRoot!.querySelector('svg')).not.toBeNull();
  });

  it('is clicked once per click', async () => {
    const onClick = vi.fn();
    await render(<app-icon-button icon={closeOutline} alt="close" onClick={onClick}></app-icon-button>);
    await page.getByRole('button', { name: 'close' }).click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
