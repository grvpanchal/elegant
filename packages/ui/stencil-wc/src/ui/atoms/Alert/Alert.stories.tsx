import type { Meta, StoryObj } from '@stencil/storybook-plugin';
import { h } from '@stencil/core';
import { AppAlert } from './Alert.component';

const meta = {
  title: 'Atoms/Alert',
  component: AppAlert,
  // Toasts open over the page, so each needs a page of its own in the docs.
  parameters: { docs: { story: { inline: false, height: '120px' } } },
  render: (args) => <app-alert {...args}></app-alert>,
} satisfies Meta<AppAlert>;

export default meta;
type Story = StoryObj<any>;

export const Default: Story = {
  args: { show: true, message: 'Sample Alert' },
};

export const Error: Story = {
  args: { show: true, variant: 'error', message: 'Sample Error Alert' },
};
