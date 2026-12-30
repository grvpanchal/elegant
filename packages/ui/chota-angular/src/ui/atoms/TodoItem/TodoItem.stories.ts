import type { Meta, StoryObj } from '@storybook/angular';
import TodoItemComponent from './TodoItem.component';

type Story = StoryObj<TodoItemComponent>;

export default {
  title: 'Atoms/TodoItem',
  component: TodoItemComponent,
} satisfies Meta<TodoItemComponent>;

export const Default: Story = {
  args: {
    text: 'Sample Todo',
    completed: false,
  },
};

export const Completed: Story = {
  args: {
    text: 'Completed Todo',
    completed: true,
  },
};

