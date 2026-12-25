---
name: ui-skeleton
description: Skeleton loading placeholders — gray-shape stand-ins that mirror final content dimensions, use subtle shimmer/pulse animation, and prevent layout shift. Use when replacing generic spinners with content-shaped placeholders, reducing perceived latency on slow routes, or preventing CLS on image-heavy cards.
when_to_use: Replacing generic spinners with content-shaped placeholders (CardSkeleton, ListSkeleton); preventing layout shift (CLS) during data load; designing shimmer/pulse animations; deciding when not to show a skeleton (<200ms loads).
paths:
  - "**/ui/skeletons/**/*.{jsx,tsx,vue,js,ts}"
  - "**/components/skeletons/**/*"
  - "**/*Skeleton*.{jsx,tsx,vue,js,ts}"
---

# Skeleton

## What is a Skeleton?

Skeletons are loading placeholders that mimic the structure of upcoming content—gray shapes showing where text, images, and UI elements will appear. They reduce perceived wait time and prevent layout shift.

## Key Principles

1. **Match Final Layout**: Skeleton shapes must mirror the actual content structure. If a card has title + 3 lines of text + image, the skeleton shows those exact placeholder shapes.

2. **Progressive Disclosure**: Replace skeleton with real content as data loads—don't wait for everything. Partial content is better than full skeleton.

3. **Reduce Perceived Latency**: A preview of the layout can make a wait feel shorter than a spinner does. That is a bonus. What you can check is the space: nothing moves when the content arrives.

## Best Practices

✅ **DO**:
- Match skeleton dimensions to actual content: reuse the real row's class, and draw as many rows as the page size
- Give each component that waits for data four states: loading, loaded, empty, error
- Set `aria-hidden="true"` on the skeleton and `aria-busy="true"` on its region
- Use subtle pulse/shimmer animation
- Create component-specific skeletons (CardSkeleton, ListSkeleton)
- Replace progressively as data arrives
- Keep skeleton code lightweight

❌ **DON'T**:
- Use generic spinners where skeletons fit
- Create skeletons that don't match final layout
- Animate aggressively (distracting)
- Flash a skeleton for fast-loading content (<200ms): delay its colour in CSS, and never `return null` while waiting
- Swap rows that are already on screen for a skeleton during a refresh
- Cause layout shift when content replaces skeleton

## Code Patterns

### Recommended

```jsx
// CardSkeleton.jsx
const CardSkeleton = () => (
  <div className="card-skeleton" aria-hidden="true">
    <div className="skeleton-image skeleton-pulse" />
    <div className="skeleton-content">
      <div className="skeleton-title skeleton-pulse" />
      <div className="skeleton-text skeleton-pulse" />
      <div className="skeleton-text skeleton-text--short skeleton-pulse" />
    </div>
  </div>
);

// Usage with loading state
const ProductCard = ({ product, status }) => {
  if (status === "loading") return <CardSkeleton />;
  if (status === "error") return <LoadError />;
  return <Card product={product} />;
};
```

```css
/* Skeleton animation */
.skeleton-pulse {
  background: color-mix(in srgb, var(--font-color) 15%, var(--bg-color));
  animation: wait 0s 200ms backwards; /* space at once, colour after 200ms */
}

@media (prefers-reduced-motion: no-preference) {
  .skeleton-pulse { animation: wait 0s 200ms backwards, pulse 1s 200ms infinite alternate; }
}

@keyframes wait { from { opacity: 0; } }
@keyframes pulse { to { opacity: 0.4; } }
```

### Avoid

```jsx
// ❌ WRONG - Generic skeleton doesn't match content
const Loading = () => <div className="spinner" />;

// ✅ CORRECT - Skeleton matches actual card structure
const CardSkeleton = () => (
  <div className="card">
    <div className="skeleton skeleton--image" />
    <div className="skeleton skeleton--title" />
    <div className="skeleton skeleton--text" />
  </div>
);
```

## Related Terminologies

- **Component** (UI) - Skeletons are loading variants of components
- **Props** (UI) - Loading state often passed as prop
- **SSR** (Server) - Can prevent need for skeletons
- **Ajax** (State) - Data fetching triggers skeleton display

## Quality Gates

- [ ] Skeleton matches final content structure
- [ ] Subtle animation (not distracting)
- [ ] No layout shift on content load: the Loading story is as tall as Default with a full page of rows
- [ ] Stories exist for Default, Loading, Empty and Error
- [ ] Space is taken at once, and the shape shows after 200ms
- [ ] Pulse runs only under `prefers-reduced-motion: no-preference`
- [ ] Component-specific (not generic)

**Source**: `/docs/ui/skeleton.md`
