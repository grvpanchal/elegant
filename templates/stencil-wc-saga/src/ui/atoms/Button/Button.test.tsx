import { describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { h, render } from '@stencil/vitest';
import '../Loader/Loader.component';
import './Button.component';

describe('<app-button>', () => {
  it('draws its slot in the variant it is given', async () => {
    const { root } = await render(<app-button variant="outline">Add</app-button>);
    await expect.element(page.getByText('Add')).toBeInTheDocument();
    expect(root.shadowRoot!.querySelector('ion-button')).toHaveClass('button-outline');
  });

  it('is clicked once per click', async () => {
    const onClick = vi.fn();
    await render(<app-button onClick={onClick}>Add</app-button>);
    await page.getByRole('button', { name: 'Add' }).click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('submits the form around it only when type is submit', async () => {
    const onSubmit = vi.fn((e: Event) => e.preventDefault());
    await render(
      <form onSubmit={onSubmit}>
        <app-button>Plain</app-button>
        <app-button type="submit">Send</app-button>
      </form>,
    );
    await page.getByRole('button', { name: 'Plain' }).click();
    expect(onSubmit).not.toHaveBeenCalled();
    await page.getByRole('button', { name: 'Send' }).click();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('shows a loader and does not submit while loading', async () => {
    const onSubmit = vi.fn((e: Event) => e.preventDefault());
    await render(
      <form onSubmit={onSubmit}>
        <app-button type="submit" isLoading={true}>Send</app-button>
      </form>,
    );
    await expect.element(page.getByRole('button', { name: 'Loading' })).toBeDisabled();
    await page.getByRole('button', { name: 'Loading' }).click({ force: true });
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
