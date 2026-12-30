import type { Meta, StoryObj } from '@stencil/storybook-plugin';
import { h } from '@stencil/core';
import { trashOutline } from 'ionicons/icons';
import { AppIconButton } from './IconButton.component';

const meta = {
  title: 'Atoms/IconButton',
  component: AppIconButton,
  render: (args) => <app-icon-button {...args}></app-icon-button>,
} satisfies Meta<AppIconButton>;

export default meta;
type Story = StoryObj<any>;

export const Default: Story = {
  args: { alt: 'remove', icon: trashOutline, color: 'danger' },
};
