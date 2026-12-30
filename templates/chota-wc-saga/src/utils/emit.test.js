import emit from './events/emit.js';

describe('emit utility', () => {
  it('creates custom event', () => {
    const dispatched = [];
    const mockEl = {
      dispatchEvent: (event) => dispatched.push(event)
    };
    emit(mockEl, 'testEvent', { data: 'test' });
    expect(dispatched.length).toBe(1);
    expect(dispatched[0].type).toBe('testEvent');
    expect(dispatched[0].detail).toEqual({ data: 'test' });
  });

  it('handles undefined data', () => {
    const dispatched = [];
    const mockEl = {
      dispatchEvent: (event) => dispatched.push(event)
    };
    emit(mockEl, 'click');
    expect(dispatched.length).toBe(1);
    expect(dispatched[0].type).toBe('click');
  });
});
