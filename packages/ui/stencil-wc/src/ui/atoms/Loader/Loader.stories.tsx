import type { Meta, StoryObj } from '@stencil/storybook-plugin';
import { h } from '@stencil/core';
import { AppLoader } from './Loader.component';

const meta = {
  title: 'Atoms/Loader',
  component: AppLoader,
  render: (args) => <app-loader {...args}></app-loader>,
} satisfies Meta<AppLoader>;

export default meta;
type Story = StoryObj<any>;

export const Default: Story = {
  args: { size: '64px' },
};
