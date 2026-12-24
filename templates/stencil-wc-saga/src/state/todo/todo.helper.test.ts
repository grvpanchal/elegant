import { describe, expect, it } from 'vitest';
import { mapTodoData, toggleCheckedState } from './todo.helper';

describe('todo helpers', () => {
  it('mapTodoData returns data as-is', () => {
    const data = [{ id: '1', text: 'Test', completed: false }];
    expect(mapTodoData(data)).to.deep.equal(data);
  });

  it('toggleCheckedState toggles completed status', () => {
    expect(toggleCheckedState({ id: '1', text: 'Test', completed: false })).to.deep.equal({ id: '1', text: 'Test', completed: true });
    expect(toggleCheckedState({ id: '1', text: 'Test', completed: true })).to.deep.equal({ id: '1', text: 'Test', completed: false });
  });
});
