import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AddTodoForm from './AddTodoForm.component';

describe('<AddTodoForm />', () => {
  const defaultProps = {
    buttonInfo: { label: 'Add', variant: 'primary' },
    placeholder: 'Add your task',
    isLoading: false,
    onTodoAdd: vi.fn(),
    onTodoUpdate: vi.fn(),
    todoValue: '',
  };

  it('Renders successfully without error', () => {
    const { container } = render(<AddTodoForm {...defaultProps} />);
    expect(container).toBeTruthy();
  });

  it('Renders with default props', () => {
    const { container } = render(<AddTodoForm />);
    expect(container).toBeTruthy();
    expect(screen.getByRole('button')).toHaveTextContent('Add');
  });

  it('Calls onTodoAdd when form is submitted with text', () => {
    const onTodoAdd = vi.fn();
    render(<AddTodoForm {...defaultProps} onTodoAdd={onTodoAdd} />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'New todo' } });
    fireEvent.submit(input.closest('form'));
    expect(onTodoAdd).toHaveBeenCalledWith('New todo');
  });

  it('Does not call onTodoAdd when form is submitted with empty text', () => {
    const onTodoAdd = vi.fn();
    render(<AddTodoForm {...defaultProps} onTodoAdd={onTodoAdd} />);
    const form = screen.getByRole('textbox').closest('form');
    fireEvent.submit(form);
    expect(onTodoAdd).not.toHaveBeenCalled();
  });

  it('Does not call onTodoAdd when form is submitted with whitespace only', () => {
    const onTodoAdd = vi.fn();
    render(<AddTodoForm {...defaultProps} onTodoAdd={onTodoAdd} />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '   ' } });
    fireEvent.submit(input.closest('form'));
    expect(onTodoAdd).not.toHaveBeenCalled();
  });

  it('Calls onTodoUpdate when todoValue is provided', () => {
    const onTodoUpdate = vi.fn();
    render(<AddTodoForm {...defaultProps} onTodoUpdate={onTodoUpdate} todoValue="Existing todo" />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'Updated text' } });
    fireEvent.submit(input.closest('form'));
    expect(onTodoUpdate).toHaveBeenCalledWith('Updated text');
  });

  it('Clears input after submission', () => {
    render(<AddTodoForm {...defaultProps} />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'New todo' } });
    fireEvent.submit(input.closest('form'));
    expect(input.value).toBe('');
  });

  it('Disables input when isLoading is true', () => {
    render(<AddTodoForm {...defaultProps} isLoading={true} />);
    const input = screen.getByRole('textbox');
    expect(input).toBeDisabled();
  });

  it('Updates input value when todoValue prop changes', () => {
    const { rerender } = render(<AddTodoForm {...defaultProps} todoValue="Initial" />);
    expect(screen.getByRole('textbox').value).toBe('Initial');

    rerender(<AddTodoForm {...defaultProps} todoValue="Updated" />);
    expect(screen.getByRole('textbox').value).toBe('Updated');
  });

  it('Displays button label correctly', () => {
    render(<AddTodoForm {...defaultProps} buttonInfo={{ label: 'Save', variant: 'primary' }} />);
    expect(screen.getByRole('button')).toHaveTextContent('Save');
  });

  it('Displays the placeholder text', () => {
    render(<AddTodoForm {...defaultProps} />);
    expect(screen.getByPlaceholderText('Add your task')).toBeInTheDocument();
  });

  it('Updates input value when typed', () => {
    render(<AddTodoForm {...defaultProps} />);
    const input = screen.getByRole('textbox');
    expect(input.value).toBe('');
    fireEvent.change(input, { target: { value: 'Typing text' } });
    expect(input.value).toBe('Typing text');
  });

  it.each([undefined, null])('Works when todoValue is %s', (todoValue) => {
    const onTodoAdd = vi.fn();
    const onError = vi.fn((e) => e.preventDefault());
    window.addEventListener('error', onError);
    const { container } = render(<AddTodoForm onTodoAdd={onTodoAdd} todoValue={todoValue} />);
    fireEvent.submit(container.querySelector('form'));
    window.removeEventListener('error', onError);
    expect(onError).not.toHaveBeenCalled();
    expect(onTodoAdd).not.toHaveBeenCalled();
  });
});
