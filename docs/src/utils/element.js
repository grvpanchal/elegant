/**
 * The base of every component on the site.
 *
 * Components live in the light DOM. Jekyll has already written their words into
 * the page, so the site reads, prints and indexes without a script; the element
 * adds what HTML cannot do. Nothing here knows about the store: a container
 * passes state in as properties and listens for the events (utils/connect.js).
 *
 *   static props = { done: "boolean", slugs: "list", user: "data" }
 *
 * Each prop is an attribute (`done`, `slugs="a b"`) and a property; "data" is a
 * property only. Setting one asks for a single update(), however many change.
 */
const parse = {
  string: (text) => text ?? "",
  number: (text) => Number(text ?? 0),
  boolean: (text) => text !== null,
  list: (text) => (text ?? "").split(/[\s,]+/).filter(Boolean),
  json: (text) => (text ? JSON.parse(text) : null),
  data: () => undefined,
};

const kebab = (name) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

export class AppElement extends HTMLElement {
  static props = {};

  // Read once by customElements.define(), which makes it the place to turn
  // `props` into accessors too.
  static get observedAttributes() {
    for (const [name, type] of Object.entries(this.props)) {
      if (name in this.prototype) continue;
      Object.defineProperty(this.prototype, name, {
        get() {
          if (!this.#values.has(name)) this.#values.set(name, parse[type](this.getAttribute(kebab(name))));
          return this.#values.get(name);
        },
        set(value) {
          if (Object.is(this[name], value)) return;
          this.#values.set(name, value);
          this.requestUpdate();
        },
      });
    }
    return Object.keys(this.props).map(kebab);
  }

  #values = new Map();
  #life = null;
  #queued = false;

  connectedCallback() {
    if (this.#life) return;
    this.#life = new AbortController();
    // A property set before this class was loaded sits on the element itself
    // and would hide the accessor.
    for (const name of Object.keys(this.constructor.props)) {
      if (!Object.hasOwn(this, name)) continue;
      const value = this[name];
      delete this[name];
      this[name] = value;
    }
    this.setup();
    this.update();
  }

  disconnectedCallback() {
    this.#life?.abort();
    this.#life = null;
  }

  attributeChangedCallback(attribute) {
    this.#values.delete(Object.keys(this.constructor.props).find((name) => kebab(name) === attribute));
    this.requestUpdate();
  }

  /** Runs each time the element enters the page: find the markup, add listeners. */
  setup() {}

  /** Runs after setup() and after props change: make the page say what they say. */
  update() {}

  requestUpdate() {
    if (this.#queued || !this.#life) return;
    this.#queued = true;
    queueMicrotask(() => {
      this.#queued = false;
      if (this.#life) this.update();
    });
  }

  /** Aborted when the element leaves the page. */
  get life() {
    return this.#life.signal;
  }

  /** A listener that goes away with the element. */
  listen(target, type, handler, options = {}) {
    target?.addEventListener(type, handler, { ...options, signal: this.life });
  }

  /** Tell whoever placed this element what happened. It goes no further than them. */
  emit(type, detail) {
    this.dispatchEvent(new CustomEvent(type, { detail }));
  }

  $(selector) {
    return this.querySelector(selector);
  }

  $$(selector) {
    return [...this.querySelectorAll(selector)];
  }
}
