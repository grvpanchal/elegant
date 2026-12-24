import type { Meta, StoryObj } from '@stencil/storybook-plugin';
import { h } from '@stencil/core';
import { AppLayout } from './Layout.component';

const meta = {
  title: 'Templates/Layout',
  component: AppLayout,
  // Ionic's app shell fills the window, so the docs page needs one for it.
  parameters: { docs: { story: { inline: false, height: '240px' } } },
  render: () => (
    <app-layout>
      <app-site-header slot="header" headerData={{ brandName: 'Todo App', theme: 'light' }} events={{ onThemeChangeClick: () => {} }}></app-site-header>
      <p>Page content</p>
    </app-layout>
  ),
} satisfies Meta<AppLayout>;

export default meta;
type Story = StoryObj<any>;

export const Default: Story = {
  args: {},
};
