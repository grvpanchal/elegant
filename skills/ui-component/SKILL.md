---
name: ui-component
description: General component design — encapsulation of HTML/CSS/JS, single-responsibility, framework-agnostic patterns (props in, events out), colocated styles, and isolation-testable units. Use when reviewing any component's structure, refactoring a god component, or writing a native Web Component.
when_to_use: Reviewing a component for single-responsibility and encapsulation; splitting a "god component" that does too much; wiring props-in/events-out boundaries; authoring native custom elements with Shadow DOM.
paths:
  - "**/components/**/*.{jsx,tsx,vue,js,ts}"
  - "**/ui/**/*.{jsx,tsx,vue,js,ts}"
---

# Component

## What is a Component?

Components are self-contained, reusable UI units that encapsulate structure (HTML), styling (CSS), and behavior (JavaScript). They're the fundamental building blocks of modern web applications.

## Key Principles

1. **Encapsulation**: Each component manages its own presentation, styling, and interactions. External code interacts only through props/events. The contract (name, props, slots, events) concerns every caller; the insides concern nobody else.

2. **Framework Agnostic Patterns**: Core component patterns (props in, events out, composition) work across React, Vue, Angular, Web Components.

3. **Single Responsibility**: Each component handles one piece of functionality. Split when fetching and drawing are mixed, or a part has state nothing else reads, states worth their own story, or a second caller today. Do not split on line count alone.

## Best Practices

✅ **DO**:
- Keep components focused on one purpose
- Accept configuration via props/attributes
- Emit events for parent communication
- Give every value one owner: the caller (prop), the component (state), or neither (derived)
- Colocate styles with component (CSS modules, scoped styles)
- Write self-documenting prop interfaces
- Make components testable in isolation

❌ **DON'T**:
- Create god components that do everything
- Reach outside component boundary for data
- Use global styles that leak, or target another component's class names. A colocated `.css` import is still global
- Copy a prop into state; if a draft needs it, test a later prop change
- Define a component inside another component (it remounts on every render)
- Read private state in tests; assert on what is drawn and emitted
- Tightly couple to specific parent components
- Ignore accessibility requirements

## Code Patterns

### Recommended

```jsx
// ToggleSwitch.jsx - Self-contained component
import './ToggleSwitch.css';

const ToggleSwitch = ({ 
  value, 
  onChange, 
  label,
  disabled = false 
}) => {
  const handleToggle = () => {
    if (!disabled) onChange(!value);
  };

  return (
    <label className="toggle-switch">
      <span className="toggle-switch__label">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        onClick={handleToggle}
        disabled={disabled}
        className={`toggle-switch__track ${value ? 'is-on' : ''}`}
      >
        <span className="toggle-switch__thumb" />
      </button>
    </label>
  );
};
```

### Web Component Pattern

```javascript
// custom-button.js - Native Web Component
class CustomButton extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).innerHTML = `
      <style>button { padding: 8px 16px; }</style>
      <button type="button"></button>
    `;
  }
  
  connectedCallback() {
    this.render();
  }
  
  static get observedAttributes() {
    return ['label', 'disabled'];
  }
  
  attributeChangedCallback() {
    this.render();
  }
  
  render() {
    const button = this.shadowRoot.querySelector('button');
    // textContent, never innerHTML: the label comes from outside
    button.textContent = this.getAttribute('label') || 'Click';
    button.disabled = this.hasAttribute('disabled');
  }
}

customElements.define('custom-button', CustomButton);
```

## Related Terminologies

- **Atom/Molecule/Organism** (UI) - Component hierarchy levels
- **Props** (UI) - How components receive data
- **Events** (UI) - How components communicate up
- **Element** (UI) - DOM representation of components

## Quality Gates

- [ ] Single responsibility maintained
- [ ] Props interface clearly defined
- [ ] Events used for parent communication
- [ ] Styles scoped to component
- [ ] Accessible (keyboard, screen reader)
- [ ] Testable in isolation
- [ ] A change to the insides touches one component folder; a changed prop or event comes with a list of every caller (`grep -rl "<Name" src`)

**Source**: `/docs/ui/component.md`
