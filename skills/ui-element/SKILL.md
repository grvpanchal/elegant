---
name: ui-element
description: Element concepts — the distinction between Component (blueprint), Element (`{ type, props }` description object), and DOM node (browser primitive), plus custom-element registration via `customElements.define`. Use when teaching the JSX→createElement→DOM pipeline or registering Web Components with observedAttributes lifecycle.
when_to_use: Clarifying Component vs Element vs DOM-node terminology; reading how JSX desugars to createElement calls; registering custom elements with observedAttributes/attributeChangedCallback; waiting on customElements.whenDefined.
paths:
  - "**/components/**/*.{jsx,tsx,vue,js,ts}"
  - "**/ui/**/*.{jsx,tsx,vue,js,ts}"
---

# Element

## What is an Element?

An element is a tagged node in the page, and its tag decides the role, focus and keyboard behaviour it starts with. In React the word also names the description a render returns, `{ type: 'button', props: {...} }`, which React turns into that node.

## Key Principles

1. **Component vs Element vs DOM Node**: Component = blueprint (function/class), Element = description object, DOM Node = actual browser object. React creates elements, then updates DOM.

2. **Elements are Cheap**: Creating element objects is fast and doesn't touch the DOM. Create thousands without performance concern—actual DOM updates are batched and optimized.

3. **Immutable Description**: Elements describe what UI should look like at a point in time. They're immutable—to update UI, create new elements.

## Best Practices

✅ **DO**:
- Choose the native element by what the user does: `button` acts, `a href` navigates, `form` submits, `dialog` interrupts
- Understand JSX compiles to `jsx()` calls from `react/jsx-runtime` (`createElement()` is the form without JSX)
- Return elements from component render functions
- Use element composition for flexible APIs
- Understand element tree = virtual DOM

❌ **DON'T**:
- Put `role="button"` or a click handler on a `div`, `span` or heading: a role adds no focus and no keys
- Confuse elements with DOM nodes
- Mutate element objects after creation
- Manually create elements when JSX works
- Forget that elements are just objects

## Code Patterns

### Understanding Elements

```jsx
// JSX creates element objects
const element = <button className="btn">Click</button>;

// The same without JSX:
const element = createElement(
  'button',
  { className: 'btn' },
  'Click'
);

// Resulting object (simplified; in React 19 a ref is an ordinary prop):
{
  type: 'button',
  props: {
    className: 'btn',
    children: 'Click'
  },
  key: null
}

// Component elements
const element = <MyButton label="Click" />;

// Compiles to:
{
  type: MyButton,  // Component reference
  props: { label: 'Click' }
}
```

### Custom Elements (Web Components)

```javascript
// Custom element definition
class MyButton extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }
  
  connectedCallback() {
    this.render();
  }
  
  static get observedAttributes() {
    return ['label'];
  }
  
  attributeChangedCallback(name, oldVal, newVal) {
    this.render();
  }
  
  render() {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = this.getAttribute('label') || 'Click';
    this.shadowRoot.replaceChildren(button);
  }
}

customElements.define('my-button', MyButton);

// Usage
<my-button label="Submit"></my-button>
```

### Element States (Custom Elements)

```javascript
// Custom element lifecycle states:
// - undefined: Not registered yet (renders its content, reports no error)
// - failed: Its constructor threw
// - uncustomized: An ordinary built-in element
// - custom: Successfully defined and registered

// Check if element is defined
customElements.whenDefined('my-button').then(() => {
  console.log('my-button is now defined');
});
```

## Related Terminologies

- **Component** (UI) - Blueprints that create elements
- **DOM** (UI) - Elements become DOM nodes
- **Props** (UI) - Element configuration
- **Attributes** (UI) - HTML attributes on elements

## Quality Gates

- [ ] Understand element vs component vs DOM node
- [ ] JSX usage over manual createElement
- [ ] Elements treated as immutable
- [ ] Custom elements properly registered: `document.querySelectorAll(':not(:defined)')` is empty (web component projects)
- [ ] `grep -rn 'role="button"' src/ui --include='*.component.*'` finds nothing new
- [ ] Every control is reached with Tab and answers its native keys (Enter and Space for a button); a custom element that wraps a form control sets `formAssociated`

**Source**: `/docs/ui/element.md`
