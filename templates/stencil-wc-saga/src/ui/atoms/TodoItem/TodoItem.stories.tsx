import type { Meta, StoryObj } from '@stencil/storybook-plugin';
import { h } from '@stencil/core';
import { AppTodoItem } from './TodoItem.component';

const meta = {
  title: 'Atoms/TodoItem',
  component: AppTodoItem,
  render: (args) => <app-todo-item {...args}></app-todo-item>,
} satisfies Meta<AppTodoItem>;

export default meta;
type Story = StoryObj<any>;

export const Default: Story = {
  args: { text: 'Sample Todo' },
};

export const Completed: Story = {
  args: { text: 'Sample Todo', completed: true },
};
