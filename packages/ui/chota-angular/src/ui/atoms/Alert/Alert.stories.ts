import type { Meta, StoryObj } from '@storybook/angular';
import AlertComponent from './Alert.component';

type Story = StoryObj<AlertComponent>;

export default {
  title: 'Atoms/Alert',
  component: AlertComponent,
} satisfies Meta<AlertComponent>;

export const Default: Story = {
  args: {
    show: true,
    message: 'Sample Alert',
  },
};

export const Error: Story = {
  args: {
    show: true,
    variant: 'error',
    message: 'Sample Error Alert',
  },
};

