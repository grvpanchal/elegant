import type { Meta, StoryObj } from '@stencil/storybook-plugin';
import { h } from '@stencil/core';
import { AppFilterGroup } from './FilterGroup.component';

const meta = {
  title: 'Molecules/FilterGroup',
  component: AppFilterGroup,
  render: (args) => <app-filter-group {...args}></app-filter-group>,
} satisfies Meta<AppFilterGroup>;

export default meta;
type Story = StoryObj<any>;

export const Default: Story = {
  args: {
    filterItems: [
      { id: '1', label: 'abc', selected: false },
      { id: '2', label: 'xyz', selected: false },
      { id: '3', label: 'pqr', selected: true },
    ],
  },
};
