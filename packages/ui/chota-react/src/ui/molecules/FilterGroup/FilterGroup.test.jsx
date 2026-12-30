import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import FilterGroup from './FilterGroup.component';

describe('<FilterGroup />', () => {
  const filterItems = [
    { id: 'SHOW_ALL', label: 'All', selected: true },
    { id: 'SHOW_COMPLETED', label: 'Completed', selected: false },
    { id: 'SHOW_ACTIVE', label: 'Active', selected: false },
  ];

  it('Renders successfully without error', () => {
    const { container } = render(<FilterGroup filterItems={filterItems} onFilterClick={() => {}} />);
    expect(container).toBeTruthy();
  });

  it('Renders all filter items', () => {
    render(<FilterGroup filterItems={filterItems} onFilterClick={() => {}} />);
    expect(screen.getByText('All')).toBeInTheDocument();
    expect(screen.getByText('Completed')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('Renders with empty filterItems array', () => {
    const { container } = render(<FilterGroup filterItems={[]} onFilterClick={() => {}} />);
    expect(container).toBeTruthy();
  });

  it('Calls onFilterClick with correct id when a filter is clicked', () => {
    const onFilterClick = vi.fn();
    render(<FilterGroup filterItems={filterItems} onFilterClick={onFilterClick} />);
    fireEvent.click(screen.getByText('Completed'));
    expect(onFilterClick).toHaveBeenCalledWith('SHOW_COMPLETED');
  });

  it('Renders with role="group"', () => {
    render(<FilterGroup filterItems={filterItems} onFilterClick={() => {}} />);
    expect(screen.getByRole('group')).toBeInTheDocument();
  });
});
