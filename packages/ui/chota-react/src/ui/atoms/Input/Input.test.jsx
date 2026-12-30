import React from 'react';
import { render, screen } from '@testing-library/react';
import Input from './Input.component';

describe('<Input />', () => {
  it('Renders successfully without error', () => {
    const { container } = render(<Input />);
    expect(container).toBeTruthy();
  });

  it('Generates a random id when not provided', () => {
    render(<Input />);
    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('id');
  });

  it('Uses provided id when given', () => {
    render(<Input id="custom-id" />);
    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('id', 'custom-id');
  });

  it('Renders with label', () => {
    render(<Input name="Test Label" />);
    expect(screen.getByText('Test Label')).toBeInTheDocument();
  });

  it('Renders with default label when no name provided', () => {
    render(<Input id="test-id" />);
    expect(screen.getByText('Some Label')).toBeInTheDocument();
  });

  it('Passes through additional props', () => {
    render(<Input id="test-id" placeholder="Enter text" type="text" />);
    const input = screen.getByPlaceholderText('Enter text');
    expect(input).toHaveAttribute('type', 'text');
  });

  it('Renders label with htmlFor matching input id', () => {
    render(<Input id="my-input" name="My Input" />);
    const label = screen.getByText('My Input');
    expect(label).toHaveAttribute('for', 'my-input');
  });
});
