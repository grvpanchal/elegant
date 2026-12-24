import type { Meta, StoryObj } from '@stencil/storybook-plugin';
import { h } from '@stencil/core';
import { informationCircleOutline } from 'ionicons/icons';
import { AppImage } from './Image.component';

const meta = {
  title: 'Atoms/Image',
  component: AppImage,
  render: (args) => <app-image {...args} style={{ width: '64px' }}></app-image>,
} satisfies Meta<AppImage>;

export default meta;
type Story = StoryObj<any>;

export const Default: Story = {
  args: { alt: 'placeholder', src: informationCircleOutline },
};
