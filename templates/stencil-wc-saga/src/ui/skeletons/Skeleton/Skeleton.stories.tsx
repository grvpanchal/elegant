import type { Meta, StoryObj } from '@stencil/storybook-plugin';
import { h } from '@stencil/core';
import { AppSkeleton } from './Skeleton.component';

const meta = {
  title: 'Skeletons/Skeleton',
  component: AppSkeleton,
  render: (args) => <app-skeleton {...args}></app-skeleton>,
} satisfies Meta<AppSkeleton>;

export default meta;
type Story = StoryObj<any>;

export const Default: Story = {
  args: { variant: 'text' },
};

export const Image: Story = {
  args: { variant: 'text', height: '400px', width: '600px' },
};

export const Avatar: Story = {
  args: { variant: 'circle', height: '64px', width: '64px' },
};
