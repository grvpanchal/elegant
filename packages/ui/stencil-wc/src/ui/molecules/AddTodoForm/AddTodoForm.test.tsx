import { describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { h, render } from '@stencil/vitest';
import '../../atoms/Button/Button.component';
import '../../atoms/Input/Input.component';
import '../../atoms/Loader/Loader.component';
import './AddTodoForm.component';

const setup = async (props = {}) => {
  const onAdd = vi.fn();
  const onUpdate = vi.fn();
  const result = await render(
    <app-add-todo-form
      placeholder="Add your task"
      onTodoAdd={(e) => onAdd(e.detail)}
      onTodoUpdate={(e) => onUpdate(e.detail)}
      {...props}
    ></app-add-todo-form>,
  );
  return { ...result, onAdd, onUpdate, input: page.getByRole('textbox') };
};

describe('<app-add-todo-form>', () => {
  it('adds the text and clears the input', async () => {
    const { onAdd, onUpdate, input } = await setup();
    await input.fill('apple');
    await page.getByRole('button', { name: 'Add' }).click();
    expect(onAdd.mock.calls).toEqual([['apple']]);
    expect(onUpdate).not.toHaveBeenCalled();
    await expect.element(input).toHaveValue('');
  });

  it('adds on Enter', async () => {
    const { onAdd, input } = await setup();
    await input.fill('apple');
    await userEvent.keyboard('{Enter}');
    expect(onAdd.mock.calls).toEqual([['apple']]);
  });

  it('ignores blank text', async () => {
    const { onAdd, input } = await setup();
    await input.fill('   ');
    await userEvent.keyboard('{Enter}');
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('updates the todo it is given, including one given later', async () => {
    const { onAdd, onUpdate, input, setProps } = await setup();
    await setProps({ todoValue: 'mango' });
    await expect.element(input).toHaveValue('mango');
    await input.fill('papaya');
    await userEvent.keyboard('{Enter}');
    expect(onUpdate.mock.calls).toEqual([['papaya']]);
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('cannot be used while loading', async () => {
    const { input } = await setup({ isLoading: true });
    await expect.element(input).toBeDisabled();
    await expect.element(page.getByRole('button', { name: 'Loading' })).toBeInTheDocument();
  });
});
