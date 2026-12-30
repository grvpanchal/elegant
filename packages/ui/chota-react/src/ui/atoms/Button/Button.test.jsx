import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Button from './Button.component';

describe('<Button />', () => {
  it('Renders successfully without error', () => {
    const { container } = render(<Button>Hello</Button>);
    expect(container).toBeTruthy();
  });

  it('Renders as loading button when isLoading is true', () => {
    render(<Button isLoading={true} className="test-class">Submit</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('loading-button');
    expect(button).toHaveClass('test-class');
  });

  it('Renders as normal button when isLoading is false', () => {
    render(<Button isLoading={false}>Submit</Button>);
    const button = screen.getByRole('button');
    expect(button).not.toHaveClass('loading-button');
    expect(button).toHaveTextContent('Submit');
  });

  it('Passes through additional props', () => {
    render(<Button data-testid="custom-button" type="submit">Click</Button>);
    const button = screen.getByTestId('custom-button');
    expect(button).toHaveAttribute('type', 'submit');
  });

  it('Removes isLoading prop from transformed props', () => {
    const { container } = render(<Button isLoading={true}>Loading</Button>);
    const button = container.querySelector('button');
    expect(button).not.toHaveAttribute('isLoading');
  });

  it('Disables button when isLoading is true', () => {
    render(<Button isLoading={true}>Loading</Button>);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
  });
});
