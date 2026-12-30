import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import TodoItem from './TodoItem.component';

describe('<TodoItem />', () => {
  const defaultProps = {
    id: 1,
    text: 'Test todo',
    completed: false,
    onToggleClick: vi.fn(),
    onEditClick: vi.fn(),
    onDeleteClick: vi.fn(),
  };

  it('Renders successfully without error', () => {
    const { container } = render(<TodoItem {...defaultProps} />);
    expect(container).toBeTruthy();
  });

  it('Displays the todo text', () => {
    render(<TodoItem {...defaultProps} />);
    expect(screen.getByText('Test todo')).toBeInTheDocument();
  });

  it('Applies line-through when completed', () => {
    render(<TodoItem {...defaultProps} completed={true} />);
    const li = screen.getByText('Test todo').closest('li');
    expect(li).toHaveStyle('text-decoration: line-through');
  });

  it('Does not apply line-through when not completed', () => {
    render(<TodoItem {...defaultProps} completed={false} />);
    const li = screen.getByText('Test todo').closest('li');
    expect(li).toHaveStyle('text-decoration: none');
  });

  it('Calls onToggleClick when checkbox is clicked', () => {
    const onToggleClick = vi.fn();
    render(<TodoItem {...defaultProps} onToggleClick={onToggleClick} />);
    const checkbox = screen.getByRole('checkbox');
    fireEvent.click(checkbox);
    expect(onToggleClick).toHaveBeenCalled();
  });

  it('Calls onEditClick when edit button is clicked', () => {
    const onEditClick = vi.fn();
    render(<TodoItem {...defaultProps} onEditClick={onEditClick} />);
    const editButtons = screen.getAllByRole('button');
    fireEvent.click(editButtons[0]);
    expect(onEditClick).toHaveBeenCalled();
  });

  it('Calls onDeleteClick when delete button is clicked', () => {
    const onDeleteClick = vi.fn();
    render(<TodoItem {...defaultProps} onDeleteClick={onDeleteClick} />);
    const deleteButtons = screen.getAllByRole('button');
    fireEvent.click(deleteButtons[1]);
    expect(onDeleteClick).toHaveBeenCalled();
  });

  it('Renders with correct checkbox id', () => {
    render(<TodoItem {...defaultProps} id={5} />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toHaveAttribute('id', 'checkbox5');
  });

  it('Names the edit and delete buttons', () => {
    const { container } = render(<TodoItem {...defaultProps} />);
    expect(container.querySelector('[alt="edit"]')).toBeInTheDocument();
    expect(container.querySelector('[alt="remove"]')).toBeInTheDocument();
  });
});
