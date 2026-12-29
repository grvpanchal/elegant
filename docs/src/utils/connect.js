/**
 * Connects a component to the store. The result is the same component with its
 * props filled from state and its events turned into operations; the component
 * itself never imports the store, which is what lets Storybook show it with
 * plain arguments.
 *
 *   connect(ProgressTracker, {
 *     props: (state, element) => ({ done: getDoneCount(state, element.slugs) }),
 *     on: { clear: () => resetProgress() },
 *   })
 *
 * `load` is for an operation the component needs as soon as it is on the page.
 */
import { store } from "elegant/state/store.js";

export const connect = (Component, { props = () => ({}), on = {}, load }) =>
  class extends Component {
    #stop;

    connectedCallback() {
      Object.assign(this, props(store.getState(), this));
      super.connectedCallback();
      for (const [type, operation] of Object.entries(on)) {
        this.listen(this, type, (event) => store.dispatch(operation(event.detail, this)));
      }
      this.#stop ??= store.subscribe(() => Object.assign(this, props(store.getState(), this)));
      if (load) store.dispatch(load(this));
    }

    disconnectedCallback() {
      this.#stop?.();
      this.#stop = undefined;
      super.disconnectedCallback();
    }
  };
