import React from 'react';
import { render, screen } from '@testing-library/react';
import Image from './Image.component';

describe('<Image />', () => {
  it('Renders successfully without error', () => {
    const { container } = render(<Image />);
    expect(container).toBeTruthy();
  });

  it('Renders an img element', () => {
    render(<Image />);
    expect(screen.getByRole('img')).toBeInTheDocument();
  });

  it('Renders with alt text', () => {
    render(<Image alt="Test image" src="test.jpg" />);
    const img = screen.getByAltText('Test image');
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', 'test.jpg');
  });

  it('Passes through additional props', () => {
    render(<Image alt="Test" src="test.jpg" data-testid="test-image" />);
    expect(screen.getByTestId('test-image')).toBeInTheDocument();
  });
});
