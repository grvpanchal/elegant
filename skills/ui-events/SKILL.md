---
name: ui-events
description: Event design — what each layer reports and with which payload, component events that stop at the parent, preventDefault vs stopPropagation, native keyboard behaviour, delegation for hand-written DOM, passive listeners, and cleanup. Use when naming callbacks, wiring click/keyboard/scroll handlers, or fixing double-firing and leaked listeners.
when_to_use: Deciding which layer adds the id to an event; choosing whether a custom event bubbles or crosses a shadow root; removing Enter/Space handlers from native buttons; adding passive scroll/touch listeners; cleaning up listeners in useEffect return; choosing preventDefault vs stopPropagation.
paths:
  - "**/components/**/*.{jsx,tsx,vue,js,ts}"
  - "**/ui/**/*.{jsx,tsx,vue,js,ts}"
---

# Events

## What are Events?

Events are browser notifications that "something happened"—clicks, keypresses, scrolls, form submissions, and hundreds more. They transform static pages into interactive applications.

## Key Principles

1. **Event Propagation**: Events flow through DOM in three phases: Capturing (down) → Target → Bubbling (up). Use `stopPropagation()` carefully.

2. **Event Delegation**: Attach one listener to parent, handle events from children via `event.target.closest()`. For hand-written or server-rendered DOM: React already delegates at its root, so a handler per row is fine in framework code.

3. **preventDefault vs stopPropagation**: `preventDefault()` stops browser default (link navigation, form submit). `stopPropagation()` stops event from reaching other listeners.

## Best Practices

✅ **DO**:
- Name an event for what happened (`onDeleteClick`) and pass an id or a value, not the DOM event
- Keep custom events `bubbles: false, composed: false` and re-emit them at each layer
- Clean up listeners on component unmount
- Use `event.currentTarget` for the element with the listener; `event.target` may be an icon inside it
- Use a native `<button>` or `<a href>`, so the keyboard already works
- Use passive listeners for wheel/touch (`{ passive: true }`)

❌ **DON'T**:
- Give a custom event a native name such as `click` (it can arrive twice)
- Forget to remove listeners (memory leaks)
- Add Enter/Space handlers to a native button (each press then fires twice)
- Block scroll with non-passive listeners
- Use inline `onclick` attributes (use addEventListener)

## Code Patterns

### Event Delegation

```javascript
// ❌ WRONG - Listener on every item
items.forEach(item => {
  item.addEventListener('click', handleClick);
});

// ✅ CORRECT - Event delegation
list.addEventListener('click', (event) => {
  const item = event.target.closest('.item');
  if (item) {
    handleClick(item.dataset.id);
  }
});
```

### Keyboard Accessibility

```javascript
// A native button turns Enter and Space into a click, so this is enough
button.addEventListener('click', handleAction);
```

### React Event Handling

```jsx
const Button = ({ onClick }) => {
  const handleClick = (event) => {
    // React synthetic event
    console.log('Target:', event.target);
    console.log('Current target:', event.currentTarget);
    onClick?.();
  };
  
  return (
    <button type="button" onClick={handleClick}>
      Click or Press Enter
    </button>
  );
};
```

### Cleanup Pattern

```jsx
// React useEffect cleanup
useEffect(() => {
  const handleScroll = () => { /* ... */ };
  window.addEventListener('scroll', handleScroll, { passive: true });
  
  return () => {
    window.removeEventListener('scroll', handleScroll);
  };
}, []);
```

### Prevent Defaults

```javascript
// Prevent form submission reload
form.addEventListener('submit', (event) => {
  event.preventDefault();
  // Handle form data via JavaScript
});

// Prevent link navigation
link.addEventListener('click', (event) => {
  event.preventDefault();
  // Handle navigation via router
});
```

## Related Terminologies

- **DOM** (UI) - Events propagate through DOM tree
- **Component** (UI) - Components handle events
- **Props** (UI) - Event callbacks passed as props
- **Accessibility** (UI) - Keyboard events for a11y

## Quality Gates

- [ ] Each event arrives exactly once, with its payload (assert the list of calls)
- [ ] No DOM event object reaches a container
- [ ] Listeners cleaned up on unmount
- [ ] Enter on a focused control triggers its action once
- [ ] preventDefault/stopPropagation used correctly
- [ ] Passive listeners for wheel/touch

**Source**: `/docs/ui/events.md`
