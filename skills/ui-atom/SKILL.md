---
name: ui-atom
description: Atomic-design guidance for UI Atoms — the smallest single-purpose building blocks (buttons, inputs, icons, labels). Use when authoring or reviewing components under ui/atoms, components/atoms, or when deciding whether a component belongs at the atom level.
when_to_use: Creating or reviewing Atom-level components; deciding whether a component is an atom vs. molecule; enforcing single-responsibility and design-token consumption in primitives.
paths:
  - "**/ui/atoms/**/*.{jsx,tsx,vue,js,ts}"
  - "**/components/atoms/**/*"
  - "**/atoms/**/*"
---

# Atom

## What is an Atom?

Atoms are the fundamental building blocks of UI—single-purpose components that do one thing well (button, input, icon, label). They're the LEGO bricks of your interface, highly reusable and composable into complex UIs.

## Key Principles

1. **Single Responsibility**: Each atom does ONE thing. A Button clicks, an Input captures text, an Icon displays a symbol. Never combine purposes.

2. **Framework Agnostic Props**: Accept simple, primitive props (strings, numbers, booleans, callbacks). Avoid framework-specific patterns in the interface.

3. **Design Token Integration**: Take spacing, colors, animations, radii, fonts and shadows from the theme's custom properties, so one edit reaches every atom. Use only tokens that exist: in the templates the spacing steps are `--spacer-1` to `--spacer-5`.

## Best Practices

✅ **DO**:
- Keep atoms short: the longest in the templates is about 60 lines. At 100, look for a second purpose
- Accept `className` or `style` for customization
- Include accessibility attributes (aria-label, role)
- Make atoms stateless when possible—receive data via props
- Export with default and named exports for flexibility

❌ **DON'T**:
- Fetch data inside atoms
- Include business logic
- Hardcode colors—use theme tokens, and never invent a token that `theme.css` does not define
- Import from `state/`, `containers/`, `molecules/` or `organisms/`
- Combine atoms that serve separate purposes (a label, an input and an error are a molecule). Rendering another atom as part of one purpose is fine: `Button` shows a `Loader`
- Manage complex internal state

## Code Patterns

### Recommended

```jsx
// Button.jsx - Single purpose atom. Native names (onClick, disabled, aria-label) pass straight through
const Button = ({ variant = 'primary', children, ...props }) => (
  <button className={`btn btn--${variant}`} {...props}>
    {children}
  </button>
);
```

### Avoid

```jsx
// ❌ WRONG - Atom doing too much
const Button = ({ onClick }) => {
  const [loading, setLoading] = useState(false);
  const handleClick = async () => {
    setLoading(true);
    await fetch('/api/action'); // Don't fetch in atoms!
    setLoading(false);
  };
  return <button onClick={handleClick}>Submit</button>;
};

// ✅ CORRECT - Parent handles logic, atom stays pure
const Button = ({ children, onClick, isLoading }) => (
  <button onClick={onClick} disabled={isLoading}>
    {isLoading ? 'Loading...' : children}
  </button>
);
```

## Related Terminologies

- **Molecule** (UI) - Composed of multiple atoms working together
- **Component** (UI) - Generic term; atoms are a type of component
- **Props** (UI) - How atoms receive data
- **Theme** (UI) - Provides design tokens atoms consume

## Quality Gates

- [ ] Single responsibility maintained
- [ ] Props are simple primitives or callbacks
- [ ] No data fetching or business logic
- [ ] No import from `state/`, `containers/`, `molecules/` or `organisms/`
- [ ] Accessibility attributes included
- [ ] Uses design tokens from theme

**Source**: `/docs/ui/atom.md`
