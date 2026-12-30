import { describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { h, render } from '@stencil/vitest';
import './Input.component';

describe('<app-input>', () => {
  it('is named by its label, or by its placeholder without one', async () => {
    await render(
      <div>
        <app-input label="Title"></app-input>
        <app-input placeholder="Add your task"></app-input>
      </div>,
    );
    await expect.element(page.getByRole('textbox', { name: 'Title' })).toBeInTheDocument();
    await expect.element(page.getByRole('textbox', { name: 'Add your task' })).toBeInTheDocument();
  });

  it('emits the text as it changes', async () => {
    const onValueChange = vi.fn();
    await render(<app-input label="Title" onValueChange={(e) => onValueChange(e.detail)}></app-input>);
    await page.getByRole('textbox').fill('apple');
    expect(onValueChange).toHaveBeenLastCalledWith('apple');
  });

  it('submits the form around it on Enter', async () => {
    const onSubmit = vi.fn((e: Event) => e.preventDefault());
    await render(
      <form onSubmit={onSubmit}>
        <app-input label="Title"></app-input>
      </form>,
    );
    await page.getByRole('textbox').click();
    await userEvent.keyboard('a{Enter}');
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
