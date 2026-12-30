import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import SiteHeader from './SiteHeader.component';

describe('<SiteHeader />', () => {
  const headerData = {
    brandName: 'My Todo App',
    theme: 'light',
  };

  const events = {
    onThemeChangeClick: vi.fn(),
  };

  beforeEach(() => {
    events.onThemeChangeClick.mockClear();
  });

  it('Renders successfully without error', () => {
    const { container } = render(<SiteHeader headerData={headerData} events={events} />);
    expect(container).toBeTruthy();
  });

  it('Displays the brand name', () => {
    render(<SiteHeader headerData={headerData} events={events} />);
    expect(screen.getByText('My Todo App')).toBeInTheDocument();
  });

  it('Calls onThemeChangeClick when theme toggle is clicked', () => {
    render(<SiteHeader headerData={headerData} events={events} />);
    const themeToggle = screen.getByRole('button', { name: /🌙/ });
    fireEvent.click(themeToggle);
    expect(events.onThemeChangeClick).toHaveBeenCalled();
  });

  it('Displays moon icon for light theme', () => {
    render(<SiteHeader headerData={headerData} events={events} />);
    expect(screen.getByText('🌙')).toBeInTheDocument();
  });

  it('Displays sun icon for dark theme', () => {
    const darkHeaderData = { ...headerData, theme: 'dark' };
    render(<SiteHeader headerData={darkHeaderData} events={events} />);
    expect(screen.getByText('☀️')).toBeInTheDocument();
  });

  it('Renders with header class', () => {
    const { container } = render(<SiteHeader headerData={headerData} events={events} />);
    expect(container.querySelector('.header')).toBeInTheDocument();
  });
});
