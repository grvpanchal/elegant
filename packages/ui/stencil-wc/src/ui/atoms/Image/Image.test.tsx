import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { h, render } from '@stencil/vitest';
import { informationCircleOutline } from 'ionicons/icons';
import './Image.component';

describe('<app-image>', () => {
  it('draws an image with its alternative text', async () => {
    await render(<app-image src={informationCircleOutline} alt="info"></app-image>);
    await expect.element(page.getByRole('img', { name: 'info' })).toEqualAttribute('src', informationCircleOutline);
  });
});
