import store, { RootState } from '../state';

/**
 * Calls `onState` with the current state and again after every change, and
 * returns the unsubscribe function. A container connects in
 * `connectedCallback` and unsubscribes in `disconnectedCallback`.
 */
export default function connect(onState: (state: RootState) => void) {
  const update = () => onState(store.getState());
  update();
  return store.subscribe(update);
}
