import type { Meta, StoryObj } from '@stencil/storybook-plugin';
import { h } from '@stencil/core';
import { AppInput } from './Input.component';

const meta = {
  title: 'Atoms/Input',
  component: AppInput,
  render: (args) => <app-input {...args}></app-input>,
} satisfies Meta<AppInput>;

export default meta;
type Story = StoryObj<any>;

export const Default: Story = {
  args: { type: 'text', placeholder: 'Template Input' },
};

export const Disabled: Story = {
  args: { placeholder: 'Template Input', disabled: true },
};
