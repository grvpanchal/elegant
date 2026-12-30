import React from 'react';
import { render, screen } from '@testing-library/react';
import TodoItems from './TodoItems.component';

describe('<TodoItems />', () => {
  const todos = [
    { id: 1, text: 'First todo', completed: false },
    { id: 2, text: 'Second todo', completed: true },
  ];

  const defaultProps = {
    todos,
    isDisabled: false,
    onToggleClick: vi.fn(),
    onEditClick: vi.fn(),
    onDeleteClick: vi.fn(),
  };

  it('Renders successfully without error', () => {
    const { container } = render(<TodoItems {...defaultProps} />);
    expect(container).toBeTruthy();
  });

  it('Renders all todo items', () => {
    render(<TodoItems {...defaultProps} />);
    expect(screen.getByText('First todo')).toBeInTheDocument();
    expect(screen.getByText('Second todo')).toBeInTheDocument();
  });

  it('Shows empty message when todos is empty', () => {
    render(<TodoItems {...defaultProps} todos={[]} />);
    expect(screen.getByText('Nothing to display here. Carry on.')).toBeInTheDocument();
  });

  it('Shows empty message when todos is undefined', () => {
    render(<TodoItems {...defaultProps} todos={undefined} />);
    expect(screen.getByText('Nothing to display here. Carry on.')).toBeInTheDocument();
  });

  it('Calls onToggleClick with correct todo when toggle is clicked', () => {
    const onToggleClick = vi.fn();
    render(<TodoItems {...defaultProps} onToggleClick={onToggleClick} />);
    const checkboxes = screen.getAllByRole('checkbox');
    checkboxes[0].click();
    expect(onToggleClick).toHaveBeenCalledWith(todos[0]);
  });

  it('Calls onEditClick with correct todo when edit is clicked', () => {
    const onEditClick = vi.fn();
    render(<TodoItems {...defaultProps} onEditClick={onEditClick} />);
    const editButtons = screen.getAllByRole('button');
    editButtons[0].click();
    expect(onEditClick).toHaveBeenCalledWith(todos[0]);
  });

  it('Calls onDeleteClick with correct id when delete is clicked', () => {
    const onDeleteClick = vi.fn();
    render(<TodoItems {...defaultProps} onDeleteClick={onDeleteClick} />);
    const deleteButtons = screen.getAllByRole('button');
    deleteButtons[1].click();
    expect(onDeleteClick).toHaveBeenCalledWith(todos[0].id);
  });

  it('Passes isDisabled prop to TodoItem children', () => {
    render(<TodoItems {...defaultProps} isDisabled={true} />);
    expect(screen.getByText('First todo')).toBeInTheDocument();
  });

  it('Shows empty message when todos is null', () => {
    render(<TodoItems {...defaultProps} todos={null} />);
    expect(screen.getByText('Nothing to display here. Carry on.')).toBeInTheDocument();
  });

  it('Applies line-through to completed todos only', () => {
    const { container } = render(<TodoItems {...defaultProps} />);
    const items = container.querySelectorAll('.todo-item');
    expect(items[0]).not.toHaveStyle('text-decoration: line-through');
    expect(items[1]).toHaveStyle('text-decoration: line-through');
  });
});
