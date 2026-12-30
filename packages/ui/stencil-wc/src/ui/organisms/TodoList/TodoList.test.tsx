import { describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { h, render } from '@stencil/vitest';
import '../../atoms/Button/Button.component';
import '../../atoms/IconButton/IconButton.component';
import '../../atoms/Input/Input.component';
import '../../atoms/Loader/Loader.component';
import '../../atoms/Alert/Alert.component';
import '../../atoms/TodoItem/TodoItem.component';
import '../../molecules/AddTodoForm/AddTodoForm.component';
import '../../molecules/TodoItems/TodoItems.component';
import '../../skeletons/Skeleton/Skeleton.component';
import './TodoList.component';

const apple = { id: '1', text: 'apple', completed: false };
const idle = { isActionLoading: false, isContentLoading: false, error: '', currentTodoItem: { text: '' } };

const setup = async (todoData = {}) => {
  const events = {
    onTodoCreate: vi.fn(),
    onTodoEdit: vi.fn(),
    onTodoUpdate: vi.fn(),
    onTodoToggleUpdate: vi.fn(),
    onTodoDelete: vi.fn(),
  };
  const result = await render(
    <app-todo-list todoData={{ ...idle, todoItems: [apple], ...todoData }} events={events}></app-todo-list>,
  );
  return { ...result, events };
};

describe('<app-todo-list>', () => {
  it('passes plain payloads to its events', async () => {
    const { events } = await setup();
    await page.getByRole('textbox').fill('mango');
    await page.getByRole('button', { name: 'Add' }).click();
    await page.getByRole('checkbox', { name: 'apple' }).click();
    await page.getByRole('button', { name: 'edit apple' }).click();
    await page.getByRole('button', { name: 'remove apple' }).click();
    expect(events.onTodoCreate.mock.calls).toEqual([['mango']]);
    expect(events.onTodoToggleUpdate.mock.calls).toEqual([[apple]]);
    expect(events.onTodoEdit.mock.calls).toEqual([[apple]]);
    expect(events.onTodoDelete.mock.calls).toEqual([['1']]);
  });

  it('saves the todo being edited', async () => {
    const { events } = await setup({ currentTodoItem: apple });
    await page.getByRole('textbox').fill('papaya');
    await page.getByRole('button', { name: 'Save' }).click();
    expect(events.onTodoUpdate.mock.calls).toEqual([['papaya']]);
  });

  it('draws skeletons in place of the list while it loads', async () => {
    const { root } = await setup({ isContentLoading: true });
    expect(root.shadowRoot!.querySelectorAll('app-skeleton')).toHaveLength(3);
    expect(root.shadowRoot!.querySelector('app-todo-items')).toBeNull();
  });

  it('shows the error', async () => {
    await setup({ error: 'Unable to load contents' });
    await expect.element(page.getByRole('status')).toHaveTextContent('Unable to load contents');
  });
});
