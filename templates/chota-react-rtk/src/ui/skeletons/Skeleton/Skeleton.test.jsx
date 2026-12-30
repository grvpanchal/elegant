import React from 'react';
import { render, screen } from '@testing-library/react';
import Skeleton from './Skeleton.component';

describe('<Skeleton />', () => {
  it('Renders successfully without error', () => {
    const { container } = render(<Skeleton />);
    expect(container).toBeTruthy();
  });

  it('Renders with default variant "text"', () => {
    render(<Skeleton />);
    const skeleton = document.querySelector('.skeleton');
    expect(skeleton).toHaveClass('skeleton-text');
  });

  it('Renders with custom variant', () => {
    render(<Skeleton variant="circle" />);
    const skeleton = document.querySelector('.skeleton');
    expect(skeleton).toHaveClass('skeleton-circle');
  });

  it('Renders with height prop', () => {
    render(<Skeleton height="24px" />);
    const skeleton = document.querySelector('.skeleton');
    expect(skeleton).toHaveStyle('height: 24px');
  });

  it('Renders with width prop', () => {
    render(<Skeleton width="100px" />);
    const skeleton = document.querySelector('.skeleton');
    expect(skeleton).toHaveStyle('width: 100px');
  });

  it('Renders with custom style prop', () => {
    render(<Skeleton style={{ backgroundColor: 'red' }} />);
    const skeleton = document.querySelector('.skeleton');
    expect(skeleton.getAttribute('style')).toContain('background-color: red');
  });

  it('Merges style prop with height and width', () => {
    render(<Skeleton height="50px" width="50px" style={{ margin: '10px' }} />);
    const skeleton = document.querySelector('.skeleton');
    expect(skeleton).toHaveStyle('height: 50px');
    expect(skeleton).toHaveStyle('width: 50px');
    expect(skeleton).toHaveStyle('margin: 10px');
  });
});
