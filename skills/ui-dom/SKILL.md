---
name: ui-dom
description: DOM access rules — the DOM is output of state, refs vs querySelector, textContent vs innerHTML (XSS risk), reading layout before writing it, and why direct DOM mutation inside React/Vue breaks reconciliation. Use when writing vanilla JS helpers, deciding between refs and querySelector, or debugging framework-vs-DOM conflicts.
when_to_use: Writing vanilla-JS DOM code; separating layout reads from writes; using refs instead of querySelector inside React/Vue; avoiding innerHTML with untrusted input; understanding HTML source vs live DOM.
paths:
  - "**/components/**/*.{jsx,tsx,vue,js,ts}"
  - "**/ui/**/*.{jsx,tsx,vue,js,ts}"
---

# DOM

## What is the DOM?

The DOM (Document Object Model) is the browser's in-memory tree structure representing your webpage. It's not the HTML file—it's the live, manipulable representation that JavaScript modifies and the browser renders.

## Key Principles

1. **HTML vs DOM**: HTML is source code; DOM is the running program. "View Source" shows HTML, "Inspect Element" shows current DOM (which frameworks like React heavily modify).

2. **Output, not source of truth**: In a component app, state decides what the DOM holds and the framework writes it. A framework compares a render with its own previous render, not with the page, so a manual change survives by accident, disappears later, or makes React throw.

3. **Tree Structure**: DOM mirrors HTML nesting—elements have parents, children, siblings. Traversal follows this tree.

## Best Practices

✅ **DO**:
- In a component, take a node from a ref or the event target; keep `querySelector` for code with no framework and for tests
- Prefer `textContent` over `innerHTML` for text (security)
- Do all layout reads first, then all writes; the browser already batches the writes
- Keep writes outside the root (the class on `body`) in one container that follows state, like `ConfigContainer`
- Limit real DOM access to focus, scroll, measurement, portals and third-party widgets in an empty element

❌ **DON'T**:
- Directly manipulate DOM when using frameworks (breaks reconciliation)
- Use `innerHTML`, `dangerouslySetInnerHTML`, `v-html` or `unsafeHTML` with unsanitised input (XSS vulnerability)
- Read layout properties in a loop that also writes (one forced layout per pass)
- Read the DOM for something the store or props already know
- Mix framework virtual DOM with direct DOM manipulation

## Code Patterns

### Recommended

```javascript
// Selection
const element = document.querySelector('.my-class');
const elements = document.querySelectorAll('.item');
const byId = document.getElementById('unique-id');

// Reading
const text = element.textContent;
const html = element.innerHTML;
const attr = element.getAttribute('data-id');

// Modifying
element.textContent = 'New text';
element.classList.add('active');
element.setAttribute('data-loaded', 'true');

// Creating elements
const newDiv = document.createElement('div');
newDiv.textContent = 'Hello';
newDiv.className = 'card';
parent.appendChild(newDiv);

// Build off-screen, insert once (plain appends in a loop also cost one layout)
const fragment = document.createDocumentFragment();
items.forEach(item => {
  const li = document.createElement('li');
  li.textContent = item.name;
  fragment.appendChild(li);
});
list.appendChild(fragment);  // Single DOM update
```

### Framework Integration

```jsx
// React: Use refs for DOM access, not direct manipulation
const MyComponent = () => {
  const inputRef = useRef(null);
  
  const focusInput = () => {
    inputRef.current.focus();  // Safe DOM access via ref
  };
  
  return <input ref={inputRef} />;
};

// ❌ WRONG in React
document.querySelector('.my-input').value = 'text';  // State never learns about it

// ✅ CORRECT in React
const [value, setValue] = useState('');
<input value={value} onChange={e => setValue(e.target.value)} />
```

## Related Terminologies

- **Element** (UI) - Framework elements become DOM nodes
- **Component** (UI) - Components render to DOM
- **Events** (UI) - DOM events trigger handlers
- **Attributes** (UI) - Attributes configure DOM elements

## Quality Gates

- [ ] Let frameworks manage DOM when using them
- [ ] Use refs for necessary direct DOM access
- [ ] No layout read inside a loop that writes
- [ ] No innerHTML, dangerouslySetInnerHTML, v-html or unsafeHTML without a sanitiser on that line
- [ ] `grep -rnE "document\.|querySelector|[iI]nnerHTML" src` (tests excluded) lists only the mount, `ConfigContainer` and exits with a stated reason

**Source**: `/docs/ui/dom.md`
