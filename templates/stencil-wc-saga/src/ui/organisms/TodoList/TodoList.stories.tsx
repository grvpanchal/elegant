import type { Meta, StoryObj } from '@stencil/storybook-plugin';
import { h } from '@stencil/core';
import { AppTodoList } from './TodoList.component';

const events = {
  onTodoCreate: () => {},
  onTodoEdit: () => {},
  onTodoUpdate: () => {},
  onTodoToggleUpdate: () => {},
  onTodoDelete: () => {},
};

const todoData = {
  isLoading: false,
  isActionLoading: false,
  isContentLoading: false,
  error: '',
  todoItems: [
    { id: '0', text: 'apple', completed: false },
    { id: '1', text: 'mango', completed: true },
    { id: '2', text: 'oranges', completed: false },
  ],
  currentTodoItem: { id: '', text: '' },
};

const meta = {
  title: 'Organisms/TodoList',
  component: AppTodoList,
  render: (args) => <app-todo-list {...args}></app-todo-list>,
} satisfies Meta<AppTodoList>;

export default meta;
type Story = StoryObj<any>;

export const Default: Story = {
  args: { todoData, events },
};

export const Empty: Story = {
  args: { todoData: { ...todoData, todoItems: [] }, events },
};

export const Loading: Story = {
  args: { todoData: { ...todoData, isContentLoading: true }, events },
};

export const Error: Story = {
  args: { todoData: { ...todoData, todoItems: [], error: 'Unable to load contents' }, events },
};
