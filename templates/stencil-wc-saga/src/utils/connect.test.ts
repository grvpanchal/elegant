import { afterEach, describe, expect, it, vi } from 'vitest';
import store from '../state';
import { updateConfig } from '../state/config/config.actions';
import connect from './connect';

describe('connect', () => {
  afterEach(() => {
    store.dispatch(updateConfig({ name: 'Todo App' }));
  });

  it('gives the state now and after each change, until it is disconnected', () => {
    const names = vi.fn();
    const disconnect = connect((state) => names(state.config.name));
    store.dispatch(updateConfig({ name: 'Second' }));
    disconnect();
    store.dispatch(updateConfig({ name: 'Third' }));
    expect(names.mock.calls).toEqual([['Todo App'], ['Second']]);
  });
});
