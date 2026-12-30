---
name: ui-theme
description: Design-token systems — semantic CSS custom properties for colours, spacing, typography, and shadows, with light/dark theme switching via a `body.dark` class override. Use when setting up a token catalogue, auditing components for hardcoded colours/magic numbers, or adding dark-mode support via token swaps.
when_to_use: Setting up or extending a design-token catalogue; replacing hardcoded colours/spacing with `var(--token)` references; implementing dark-mode via a `body.dark` class override; enforcing semantic names (--color-error) over value names (--color-red).
paths:
  - "**/theme/**/*.{css,scss,less}"
  - "**/styles/**/*.{css,scss,less}"
  - "**/tokens/**/*"
  - "**/*theme*.{css,js,ts}"
---

# Theme

## What is a Theme?

Themes are systematic design languages implemented through CSS—design tokens covering colors, typography, spacing, shadows, and interactions that ensure visual consistency across your entire application.

## Key Principles

1. **Design Tokens**: Use named tokens (`--color-primary`) not raw values, and only names the project's theme file defines (`src/ui/theme.css` in the templates, `src/ui/theme.js` with Material UI). Names are case sensitive. An undefined name fails silently: no error, just the initial or inherited value.

2. **CSS Custom Properties**: Prefer CSS variables over preprocessor variables for runtime flexibility (dark mode, user preferences) without recompilation.

3. **Semantic Naming**: Use purpose-based names (`--color-error`) not value-based (`--color-red`). Allows theme changes without renaming.

## Best Practices

✅ **DO**:
- Define all design decisions as tokens
- Use CSS custom properties (variables)
- Support light/dark mode via token switching, and set `color-scheme` so native controls follow
- Give a new colour its light and dark value in the same change
- Create semantic color names (primary, error, surface)
- Document token usage and values
- Organize tokens by category, in SCARFS order as the templates do: spacing, colors, animations, radii, fonts, shadows

❌ **DON'T**:
- Hardcode colors/spacing in components
- Use magic numbers (`padding: 17px`)
- Create one-off values outside token system
- Invent a token when no name fits, or hide the gap with a fallback (`var(--x, #fff)`): report the missing token
- Compare the theme name in a component to choose a colour (icons inside an `<img>` are the exception)
- Mix token naming conventions
- Forget accessibility (contrast ratios)

## Code Patterns

### Recommended

```css
/* tokens.css - Example names for a NEW catalogue. In an existing project,
   read its theme file and use those names instead. */
:root {
  /* Color tokens - semantic names */
  --color-primary: #3b82f6;
  --color-primary-hover: #2563eb;
  --color-error: #ef4444;
  --color-success: #22c55e;
  
  /* Surface colors */
  --color-surface: #ffffff;
  --color-surface-elevated: #f8fafc;
  --color-text: #1e293b;
  --color-text-muted: #64748b;
  
  /* Spacing scale */
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --spacing-lg: 1.5rem;
  --spacing-xl: 2rem;
  
  /* Typography */
  --font-family: system-ui, sans-serif;
  --font-size-sm: 0.875rem;
  --font-size-base: 1rem;
  --font-size-lg: 1.25rem;
}

/* Dark mode via token override (toggle a `dark` class on <body>) */
body.dark {
  color-scheme: dark; /* native inputs and checkboxes */
  --color-surface: #0f172a;
  --color-text: #f1f5f9;
}
```

```jsx
// Component using tokens
// (whole names in CSS: a name built from a prop cannot be searched for)
const Button = ({ variant, children }) => (
  <button className={`button ${variant}`}>{children}</button>
);
// .button.primary { background: var(--color-primary); }
```

### Avoid

```css
/* ❌ WRONG - Hardcoded values */
.button {
  background: #3b82f6;  /* Magic color */
  padding: 8px 16px;    /* Magic numbers */
}

/* ✅ CORRECT - Use tokens */
.button {
  background: var(--color-primary);
  padding: var(--spacing-sm) var(--spacing-md);
}
```

## Related Terminologies

- **Atom** (UI) - Atoms consume theme tokens
- **Component** (UI) - All components reference theme
- **Accessibility** (UI) - Theme must meet contrast requirements
- **Props** (UI) - Pass a role (`variant`), not a colour or the theme name

## Quality Gates

- [ ] All colors defined as tokens: a search for hex, `rgb(` and `hsl(` in component styles finds nothing new
- [ ] Every `var(--name)` is defined in the theme file or by the CSS library
- [ ] All spacing uses scale tokens, where the project defines a scale
- [ ] Semantic naming (not value-based)
- [ ] Dark mode supported, native controls included
- [ ] Meets WCAG contrast requirements (text 4.5:1) in both themes
- [ ] Documented token catalog

**Source**: `/docs/ui/theme.md`
