import React from 'react';
import { render, screen } from '@testing-library/react';
import Layout from './Layout.component';

describe('<Layout />', () => {
  it('Renders successfully without error', () => {
    const { container } = render(<Layout />);
    expect(container).toBeTruthy();
  });

  it('Renders children', () => {
    render(
      <Layout>
        <div>Child Content</div>
      </Layout>,
    );
    expect(screen.getByText('Child Content')).toBeInTheDocument();
  });

  it('Renders with container and layout classes', () => {
    const { container } = render(
      <Layout>
        <div>Test</div>
      </Layout>,
    );
    const layoutDiv = container.querySelector('.container.layout');
    expect(layoutDiv).toBeInTheDocument();
  });

  it('Renders multiple children', () => {
    render(
      <Layout>
        <div>First</div>
        <div>Second</div>
        <div>Third</div>
      </Layout>,
    );
    expect(screen.getByText('First')).toBeInTheDocument();
    expect(screen.getByText('Second')).toBeInTheDocument();
    expect(screen.getByText('Third')).toBeInTheDocument();
  });
});
