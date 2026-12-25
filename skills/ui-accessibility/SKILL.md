---
name: ui-accessibility
description: Web accessibility (a11y) patterns — semantic HTML, ARIA attributes, keyboard navigation (Tab/Enter/Space/Arrows), focus management, colour contrast, and WCAG POUR principles. Use when reviewing components for a11y compliance, adding aria-labels to icon-only buttons, or wiring arrow-key navigation for custom dropdowns/menus.
when_to_use: Reviewing components for WCAG AA compliance; replacing `<div onclick>` with semantic HTML; adding ARIA roles/labels for custom widgets; implementing keyboard navigation or focus traps in modals; auditing colour contrast.
paths:
  - "**/components/**/*.{jsx,tsx,vue,js,ts}"
  - "**/ui/**/*.{jsx,tsx,vue,js,ts}"
---

# Accessibility

## What is Accessibility?

Accessibility (a11y) ensures web content is usable by people with disabilities—visual, auditory, motor, cognitive. It's fundamental architecture using semantic HTML, ARIA, and keyboard navigation.

## Key Principles

1. **Semantic HTML First**: Use `<button>` not `<div onclick>`. Semantic elements provide keyboard navigation, focus management, and screen reader support for free.

2. **ARIA Supplements, Doesn't Replace**: ARIA adds semantics when HTML falls short. `role="button"` tells screen readers it's a button, but you still need keyboard handlers.

3. **POUR Principles**: **P**erceivable (alt text), **O**perable (keyboard nav), **U**nderstandable (clear labels), **R**obust (works with assistive tech).

## Best Practices

✅ **DO**:
- Use semantic HTML elements (`<button>`, `<nav>`, `<main>`)
- Add alt text to images (empty `alt=""` for decorative)
- Ensure keyboard navigation (Tab, Enter, Space, Arrows)
- Maintain 4.5:1 contrast ratio for text, 3:1 for large text and control borders, in every theme
- Expose state as an attribute, not only a colour (`aria-pressed`, `aria-expanded`, `aria-invalid`)
- Render errors inside `role="alert"` and other async results inside `role="status"`
- Add visible focus indicators
- Name icon-only buttons after the action and its object ("Delete Buy milk")
- Test with screen reader (VoiceOver, NVDA)

❌ **DON'T**:
- Use `<div>` or `<span>` for interactive elements
- Remove focus outlines without replacement
- Rely on color alone to convey information
- Forget keyboard users exist
- Use ARIA when semantic HTML works
- Fill a missing label with fallback text ("Some Label"); make the label prop required
- Hide content with `display: none` if screen readers need it

## Code Patterns

### Semantic vs Non-Semantic

```html
<!-- ❌ WRONG - Non-semantic -->
<div class="button" onclick="submit()">Submit</div>
<div class="link" onclick="navigate()">Read more</div>

<!-- ✅ CORRECT - Semantic HTML -->
<button type="submit">Submit</button>
<a href="/article">Read more</a>
```

### ARIA for Custom Components

```jsx
// Icon-only button needs aria-label
<button aria-label="Close dialog" onClick={onClose}>
  <Icon name="close" aria-hidden="true" />
</button>

// Custom dropdown: focus stays on the input, which carries the state
<input
  role="combobox"
  aria-label="Country"
  aria-expanded={isOpen}
  aria-controls="country-list"
  aria-activedescendant={isOpen ? activeId : undefined}
/>
<div role="listbox" id="country-list" aria-label="Countries" hidden={!isOpen}>
  {options.map(opt => (
    <div
      key={opt.id}
      id={opt.id}
      role="option"
      aria-selected={opt.id === selectedId}
    >
      {opt.label}
    </div>
  ))}
</div>

// Live region for dynamic updates
<div aria-live="polite" aria-atomic="true">
  {statusMessage}
</div>
```

### Keyboard Navigation

```jsx
const Menu = ({ items }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  
  const handleKeyDown = (event) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActiveIndex(i => Math.min(i + 1, items.length - 1));
        event.target.nextElementSibling?.focus();
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex(i => Math.max(i - 1, 0));
        event.target.previousElementSibling?.focus();
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        items[activeIndex].onSelect();
        break;
    }
  };
  
  return (
    <ul role="menu" onKeyDown={handleKeyDown}>
      {items.map((item, index) => (
        <li
          key={item.id}
          role="menuitem"
          tabIndex={index === activeIndex ? 0 : -1}
        >
          {item.label}
        </li>
      ))}
    </ul>
  );
};
```

### Focus Management

```jsx
// showModal() traps focus, closes on Escape and restores focus
const Modal = ({ isOpen, onClose, titleId, children }) => {
  const modalRef = useRef(null);

  useEffect(() => {
    const dialog = modalRef.current;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen) dialog.close();
  }, [isOpen]);

  return (
    <dialog ref={modalRef} aria-labelledby={titleId} onClose={onClose}>
      {children}
    </dialog>
  );
};
```

## Related Terminologies

- **Attributes** (UI) - ARIA attributes enable a11y
- **Events** (UI) - Keyboard events for navigation
- **Component** (UI) - Components must be accessible
- **Semantic HTML** - Foundation of accessibility

## Quality Gates

- [ ] Semantic HTML used (not div soup): `grep -rnE '<(div|span|li|h[1-6])[^>]*onClick' src/ui` prints nothing
- [ ] All images have appropriate alt text
- [ ] Keyboard navigable (Tab, Enter, Arrows), with a test that only presses keys
- [ ] Every accessible name makes sense read alone, and no two buttons share one
- [ ] Color contrast meets WCAG AA (4.5:1 text, 3:1 large text and borders)
- [ ] Focus indicators visible
- [ ] Screen reader tested
- [ ] ARIA used only when needed

**Source**: `/docs/ui/accessibility.md`
