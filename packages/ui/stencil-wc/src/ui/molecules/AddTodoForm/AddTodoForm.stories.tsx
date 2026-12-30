import type { Meta, StoryObj } from '@stencil/storybook-plugin';
import { h } from '@stencil/core';
import { AppAddTodoForm } from './AddTodoForm.component';

const meta = {
  title: 'Molecules/AddTodoForm',
  component: AppAddTodoForm,
  render: (args) => <app-add-todo-form {...args}></app-add-todo-form>,
} satisfies Meta<AppAddTodoForm>;

export default meta;
type Story = StoryObj<any>;

export const Default: Story = {
  args: { placeholder: 'Add your task', buttonLabel: 'Add' },
};

export const Editing: Story = {
  args: { todoValue: 'mango', placeholder: 'Add your task', buttonLabel: 'Save' },
};

export const Loading: Story = {
  args: { placeholder: 'Add your task', isLoading: true, buttonLabel: 'Add' },
};
