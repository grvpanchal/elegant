import type { Meta, StoryObj } from '@stencil/storybook-plugin';
import { h } from '@stencil/core';
import { AppLink } from './Link.component';

const meta = {
  title: 'Atoms/Link',
  component: AppLink,
  render: (args: any) => <app-link {...args}>Sample Link</app-link>,
} satisfies Meta<AppLink>;

export default meta;
type Story = StoryObj<any>;

export const Default: Story = {
  args: { href: '#' },
};
