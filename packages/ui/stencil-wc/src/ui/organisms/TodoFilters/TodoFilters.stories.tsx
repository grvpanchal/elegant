import type { Meta, StoryObj } from '@stencil/storybook-plugin';
import { h } from '@stencil/core';
import { AppTodoFilters } from './TodoFilters.component';

const meta = {
  title: 'Organisms/TodoFilters',
  component: AppTodoFilters,
  render: (args) => <app-todo-filters {...args}></app-todo-filters>,
} satisfies Meta<AppTodoFilters>;

export default meta;
type Story = StoryObj<any>;

export const Default: Story = {
  args: {
    filtersData: [
      { id: '1', label: 'abc', selected: false },
      { id: '2', label: 'xyz', selected: false },
      { id: '3', label: 'pqr', selected: true },
    ],
    events: { onTodoFilterUpdate: () => {} },
  },
};

export const Loading: Story = {
  args: { isContentLoading: true, events: { onTodoFilterUpdate: () => {} } },
};
