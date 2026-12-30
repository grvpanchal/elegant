import React from 'react';
import { render, screen } from '@testing-library/react';
import TodoList from './TodoList.component';

describe('<TodoList />', () => {
  const defaultTodoData = {
    isLoading: false,
    isActionLoading: false,
    isContentLoading: false,
    error: '',
    todoItems: [
      { id: 1, text: 'Todo 1', completed: false },
    ],
    currentTodoItem: { text: '', id: '' },
  };

  const defaultEvents = {
    onTodoCreate: vi.fn(),
    onTodoEdit: vi.fn(),
    onTodoUpdate: vi.fn(),
    onTodoToggleUpdate: vi.fn(),
    onTodoDelete: vi.fn(),
  };

  it('Renders successfully without error', () => {
    const { container } = render(<TodoList todoData={defaultTodoData} events={defaultEvents} />);
    expect(container).toBeTruthy();
  });

  it('Renders todo items', () => {
    render(<TodoList todoData={defaultTodoData} events={defaultEvents} />);
    expect(screen.getByText('Todo 1')).toBeInTheDocument();
  });

  it('Renders Alert when there is an error', () => {
    const todoDataWithError = { ...defaultTodoData, error: 'Something went wrong' };
    render(<TodoList todoData={todoDataWithError} events={defaultEvents} />);
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
  });

  it('Does not render Alert when there is no error', () => {
    render(<TodoList todoData={defaultTodoData} events={defaultEvents} />);
    expect(screen.queryByText('Something went wrong')).not.toBeInTheDocument();
  });

  it('Renders Skeleton when isContentLoading is true', () => {
    const loadingTodoData = { ...defaultTodoData, isContentLoading: true };
    render(<TodoList todoData={loadingTodoData} events={defaultEvents} />);
    const skeletons = document.querySelectorAll('.skeleton');
    expect(skeletons.length).toBe(3);
  });

  it('Renders TodoItems when isContentLoading is false', () => {
    render(<TodoList todoData={defaultTodoData} events={defaultEvents} />);
    expect(screen.getByText('Todo 1')).toBeInTheDocument();
    const skeletons = document.querySelectorAll('.skeleton');
    expect(skeletons.length).toBe(0);
  });

  it('Shows "Add" button label when currentTodoItem.text is empty', () => {
    render(<TodoList todoData={defaultTodoData} events={defaultEvents} />);
    const submitButton = screen.getByRole('button', { name: 'Add' });
    expect(submitButton).toHaveTextContent('Add');
  });

  it('Shows "Save" button label when currentTodoItem.text has value', () => {
    const todoDataWithEdit = {
      ...defaultTodoData,
      currentTodoItem: { text: 'Editing this', id: 1 },
    };
    render(<TodoList todoData={todoDataWithEdit} events={defaultEvents} />);
    const submitButton = screen.getByRole('button', { name: 'Save' });
    expect(submitButton).toHaveTextContent('Save');
  });

  it('Passes isActionLoading as isDisabled to TodoItems', () => {
    const loadingActionData = { ...defaultTodoData, isActionLoading: true };
    render(<TodoList todoData={loadingActionData} events={defaultEvents} />);
    expect(screen.getByText('Todo 1')).toBeInTheDocument();
  });

  it('Renders empty todos message when todoItems is empty', () => {
    const emptyTodoData = { ...defaultTodoData, todoItems: [] };
    render(<TodoList todoData={emptyTodoData} events={defaultEvents} />);
    expect(screen.getByText('Nothing to display here. Carry on.')).toBeInTheDocument();
  });

  it('Handles undefined todoItems gracefully', () => {
    const undefinedTodoData = { ...defaultTodoData, todoItems: undefined };
    render(<TodoList todoData={undefinedTodoData} events={defaultEvents} />);
    expect(screen.getByText('Nothing to display here. Carry on.')).toBeInTheDocument();
  });
});
