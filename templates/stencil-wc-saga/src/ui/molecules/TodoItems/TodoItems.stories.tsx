import type { Meta, StoryObj } from '@stencil/storybook-plugin';
import { h } from '@stencil/core';
import { AppTodoItems } from './TodoItems.component';

const meta = {
  title: 'Molecules/TodoItems',
  component: AppTodoItems,
  render: (args) => <app-todo-items {...args}></app-todo-items>,
} satisfies Meta<AppTodoItems>;

export default meta;
type Story = StoryObj<any>;

export const Default: Story = {
  args: {
    todos: [
      { id: '0', text: 'apple', completed: false },
      { id: '1', text: 'mango', completed: true },
      { id: '2', text: 'oranges', completed: false },
    ],
  },
};

export const Empty: Story = {
  args: { todos: [] },
};
