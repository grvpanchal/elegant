import type { Meta, StoryObj } from '@stencil/storybook-plugin';
import { h } from '@stencil/core';
import { AppSiteHeader } from './SiteHeader.component';

const meta = {
  title: 'Organisms/SiteHeader',
  component: AppSiteHeader,
  render: (args) => <app-site-header {...args}></app-site-header>,
} satisfies Meta<AppSiteHeader>;

export default meta;
type Story = StoryObj<any>;

export const Default: Story = {
  args: { headerData: { brandName: 'Todo App', theme: 'light' }, events: { onThemeChangeClick: () => {} } },
};

export const Dark: Story = {
  args: { headerData: { brandName: 'Todo App', theme: 'dark' }, events: { onThemeChangeClick: () => {} } },
};
