---
name: ui-story
description: Storybook story authoring — Component Story Format (CSF) with default-export metadata and named-export stories, argTypes for Controls, play functions for interaction tests, and coverage of edge states (empty/error/loading/long-text). Use when writing `.stories.jsx/ts` files or reviewing Storybook coverage for a component.
when_to_use: Writing or reviewing `.stories.{js,jsx,ts,tsx}` files; adding argTypes for the Controls addon; covering edge-case states (empty/error/loading/long-text/icon-only); wiring play functions for interaction testing.
paths:
  - "**/*.stories.{js,jsx,ts,tsx}"
  - "**/*.story.{js,jsx,ts,tsx}"
---

# Story

## What is a Story?

Stories are Storybook component snapshots—isolated renders showing specific props/states. They serve as living documentation, visual tests, and a component workshop for exploring every edge case.

## Key Principles

1. **One State Per Story**: Each story captures ONE specific component state (Primary button, Disabled button, Loading button). Explicit, not comprehensive.

2. **Component Story Format (CSF)**: Default export = metadata, named exports = individual stories. Standard ES6 modules that are portable.

3. **Args-First**: Use `args` for props—enables Controls addon for interactive exploration and makes stories reusable as test fixtures.

## Best Practices

✅ **DO**:
- List the flags and fields the component branches on, then write one story per resulting state
- Cover edge cases (empty data, long text, errors)
- Use Controls addon for interactive exploration
- Reach a state with `args`; add a play function when it takes typing or clicking
- Group related components in story hierarchy
- Include accessibility addon checks

❌ **DON'T**:
- Create stories that need real backend data or render a container
- Pass an arg the component does not declare (`onClick` where it calls `onFilterClick`)
- Put several states in one story
- Skip error/loading/empty states
- Ignore mobile/responsive variants
- Write stories only for happy path
- Forget to document props via argTypes

## Code Patterns

### Recommended

```javascript
// Button.stories.js - Component Story Format
import { expect, fn } from 'storybook/test';
import Button from './Button.component';

export default {
  title: 'Atoms/Button',
  component: Button,
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'danger']
    }
  },
  args: { onClick: fn() }
};

// Story: Primary state
export const Primary = {
  args: {
    variant: 'primary',
    children: 'Click me'
  }
};

// Story: Disabled state
export const Disabled = {
  args: {
    variant: 'primary',
    children: 'Cannot click',
    disabled: true
  }
};

// Story: Loading state
export const Loading = {
  args: {
    variant: 'primary',
    children: 'Submit',
    isLoading: true
  }
};

// Story: With interaction test
export const WithInteraction = {
  args: { ...Primary.args },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button'));
    await expect(args.onClick).toHaveBeenCalled();
  }
};
```

### Edge Case Stories

```javascript
// Cover all edge cases
export const LongText = {
  args: {
    children: 'This is an extremely long button label that might overflow'
  }
};

export const IconOnly = {
  args: {
    children: <Icon name="search" />,
    'aria-label': 'Search'
  }
};

export const InLoadingState = {
  args: {
    isLoading: true,
    children: 'Saving...'
  }
};
```

### Avoid

```javascript
// ❌ WRONG - Story requires backend
export const WithRealData = {
  render: () => {
    const data = useFetch('/api/data');  // Don't do this!
    return <Component data={data} />;
  }
};

// ✅ CORRECT - Mock data in story
export const WithData = {
  args: {
    data: mockData  // Use mock data
  }
};
```

## Related Terminologies

- **Component** (UI) - Stories document components
- **Atom/Molecule/Organism** (UI) - Organize stories by atomic level
- **Props** (UI) - Args map to component props
- **Accessibility** (UI) - Stories enable a11y testing

## Quality Gates

- [ ] All meaningful states have stories: every flag the component branches on is set by at least one
- [ ] Edge cases covered (error, empty, loading)
- [ ] Args used (not inline props), and every arg is a prop the component declares
- [ ] No `fetch` and no import from `containers/` in a story file
- [ ] Play functions for states that need typing or clicking
- [ ] Accessible (a11y addon passes)
- [ ] Mobile/responsive variants included

**Source**: `/docs/ui/story.md`
