import React from 'react';
import { render } from '@testing-library/react';
import Loader from './Loader.component';

describe('<Loader />', () => {
  it('Renders successfully without error', () => {
    const { container } = render(<Loader />);
    expect(container).toBeTruthy();
  });

  it('Renders with default size and width', () => {
    render(<Loader />);
    const loader = document.querySelector('.loader');
    expect(loader).toHaveStyle({
      height: '48px',
      width: '48px',
      borderWidth: '5px',
      borderStyle: 'solid',
    });
  });

  it('Renders with custom size', () => {
    render(<Loader size="24px" />);
    const loader = document.querySelector('.loader');
    expect(loader).toHaveStyle({ height: '24px', width: '24px' });
  });

  it('Renders with custom width', () => {
    render(<Loader width="3px" />);
    const loader = document.querySelector('.loader');
    expect(loader).toHaveStyle({ borderWidth: '3px', borderStyle: 'solid' });
  });

  it('Renders with custom color', () => {
    render(<Loader color="#000" />);
    const loader = document.querySelector('.loader');
    expect(loader.getAttribute('style')).toContain('rgb(0, 0, 0)');
  });

  it('Renders with transparent bottom border', () => {
    render(<Loader />);
    const loader = document.querySelector('.loader');
    expect(loader.getAttribute('style')).toContain('transparent');
  });

  it('Renders with all custom props', () => {
    render(<Loader size="1.2rem" width="2px" color="#fff" />);
    const loader = document.querySelector('.loader');
    expect(loader).toHaveStyle({
      height: '1.2rem',
      width: '1.2rem',
      borderWidth: '2px',
      borderStyle: 'solid',
    });
  });
});
