import type { Meta, StoryObj } from '@stencil/storybook-plugin';
import { h } from '@stencil/core';
import { AppButton } from './Button.component';

const meta = {
  title: 'Atoms/Button',
  component: AppButton,
  render: (args: any) => <app-button {...args}>Sample Button</app-button>,
} satisfies Meta<AppButton>;

export default meta;
type Story = StoryObj<any>;

export const Default: Story = {
  args: { variant: 'solid' },
};

export const Loading: Story = {
  args: { isLoading: true },
};

export const Outline: Story = {
  args: { variant: 'outline' },
};
