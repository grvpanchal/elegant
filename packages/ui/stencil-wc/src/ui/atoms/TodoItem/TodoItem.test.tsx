import { describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { h, render } from '@stencil/vitest';
import '../IconButton/IconButton.component';
import './TodoItem.component';

describe('<app-todo-item>', () => {
  it('strikes the text through when it is completed', async () => {
    const { root, setProps } = await render(<app-todo-item text="apple"></app-todo-item>);
    const text = root.shadowRoot!.querySelector<HTMLElement>('.text')!;
    expect(text).not.toHaveClass('completed');
    await setProps({ completed: true });
    expect(text).toHaveClass('completed');
    await expect.element(page.getByRole('checkbox', { name: 'apple' })).toBeChecked();
  });

  it('emits one event for each control', async () => {
    const onToggle = vi.fn();
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    await render(
      <app-todo-item text="apple" onToggleClick={onToggle} onEditClick={onEdit} onDeleteClick={onDelete}></app-todo-item>,
    );
    await page.getByRole('checkbox', { name: 'apple' }).click();
    await page.getByRole('button', { name: 'edit apple' }).click();
    await page.getByRole('button', { name: 'remove apple' }).click();
    expect([onToggle, onEdit, onDelete].map((fn) => fn.mock.calls.length)).toEqual([1, 1, 1]);
  });
});
