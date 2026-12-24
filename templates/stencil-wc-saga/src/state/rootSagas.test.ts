import { describe, expect, it } from 'vitest';
import rootSaga from './rootSagas';

describe('rootSaga', () => {
  it('runs the todo watcher', () => {
    const { value, done } = rootSaga().next();
    expect((value as any).type).to.equal('ALL');
    expect((value as any).payload).to.have.lengthOf(1);
    expect(done).to.equal(false);
  });
});
