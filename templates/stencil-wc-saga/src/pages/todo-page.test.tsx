import { beforeEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { h, render } from '@stencil/vitest';
import store from '../state';
import { SHOW_ALL } from '../state/filters/filters.type';
import { setVisibilityFilter } from '../state/filters/filters.action';
import '../containers/ConfigContainer';
import '../containers/SiteHeaderContainer';
import '../containers/TodoFiltersContainer';
import '../containers/TodoListContainer';
import './todo-page';

// Every component, as the app has them: this is the whole app over its store.
import.meta.glob('../ui/**/*.component.tsx', { eager: true });

const item = (name: string) => page.getByRole('checkbox', { name, exact: true });

describe('<todo-page>', () => {
  beforeEach(() => {
    localStorage.setItem(
      'todo',
      JSON.stringify([
        { id: '1', text: 'apple', completed: true },
        { id: '2', text: 'mango', completed: false },
      ]),
    );
    store.dispatch(setVisibilityFilter(SHOW_ALL));
  });

  it('creates, edits and deletes a todo', async () => {
    await render(<todo-page></todo-page>);
    await expect.element(item('apple')).toBeInTheDocument();

    await page.getByRole('textbox').fill('kiwi');
    await page.getByRole('button', { name: 'Add' }).click();
    await expect.element(item('kiwi'), { timeout: 3000 }).toBeInTheDocument();

    await page.getByRole('button', { name: 'edit kiwi' }).click();
    await expect.element(page.getByRole('textbox')).toHaveValue('kiwi');
    await page.getByRole('textbox').fill('papaya');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect.element(item('papaya')).toBeInTheDocument();

    await page.getByRole('button', { name: 'remove papaya' }).click();
    await expect.element(item('papaya')).not.toBeInTheDocument();
  });

  it('filters the list', async () => {
    await render(<todo-page></todo-page>);
    await expect.element(item('apple')).toBeInTheDocument();
    // Ionic takes the click on <ion-segment-button>, around the text; `force` allows that.
    await page.getByText('Active').click({ force: true });
    await expect.element(item('apple')).not.toBeInTheDocument();
    await expect.element(item('mango')).toBeInTheDocument();
    await page.getByText('Completed').click({ force: true });
    await expect.element(item('apple')).toBeInTheDocument();
    await expect.element(item('mango')).not.toBeInTheDocument();
  });

  it('switches the theme of the page', async () => {
    await render(<todo-page></todo-page>);
    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect.poll(() => document.documentElement.classList.contains('ion-palette-dark')).toBe(true);
    await page.getByRole('button', { name: 'Switch to light theme' }).click();
    await expect.poll(() => document.documentElement.classList.contains('ion-palette-dark')).toBe(false);
  });
});
