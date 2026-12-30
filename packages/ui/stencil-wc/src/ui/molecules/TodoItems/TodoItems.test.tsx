import { describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { h, render } from '@stencil/vitest';
import '../../atoms/IconButton/IconButton.component';
import '../../atoms/TodoItem/TodoItem.component';
import './TodoItems.component';

const todos = [
  { id: '1', text: 'apple', completed: false },
  { id: '2', text: 'mango', completed: true },
];

describe('<app-todo-items>', () => {
  it('says so when there is nothing to list', async () => {
    await render(<app-todo-items></app-todo-items>);
    await expect.element(page.getByText('Nothing to display here. Carry on.')).toBeInTheDocument();
  });

  it('lists every todo', async () => {
    await render(<app-todo-items todos={todos}></app-todo-items>);
    expect(page.getByRole('listitem').elements()).toHaveLength(2);
    await expect.element(page.getByRole('checkbox', { name: 'mango' })).toBeChecked();
  });

  // A composed event from <app-todo-item> would also fire on this element, with
  // no todo in it, and the store would get an empty payload.
  it('emits each event once, with the todo in it', async () => {
    const onToggle = vi.fn();
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    await render(
      <app-todo-items
        todos={todos}
        onToggleClick={(e) => onToggle(e.detail)}
        onEditClick={(e) => onEdit(e.detail)}
        onDeleteClick={(e) => onDelete(e.detail)}
      ></app-todo-items>,
    );
    await page.getByRole('checkbox', { name: 'apple' }).click();
    await page.getByRole('button', { name: 'edit mango' }).click();
    await page.getByRole('button', { name: 'remove apple' }).click();
    expect(onToggle.mock.calls).toEqual([[todos[0]]]);
    expect(onEdit.mock.calls).toEqual([[todos[1]]]);
    expect(onDelete.mock.calls).toEqual([['1']]);
  });
});
