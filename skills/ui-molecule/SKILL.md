---
name: ui-molecule
description: Atomic-design guidance for Molecules — functional groups of atoms (SearchBar = input + button + icon; FormField = label + input + error) with a single cohesive purpose. Use when authoring or reviewing components under ui/molecules, composing atoms, or deciding atom vs molecule vs organism.
when_to_use: Creating or reviewing molecule-level components; deciding whether a component is a molecule or an organism (one job, or a section people name); composing atoms without recreating their functionality; keeping molecules purely presentational.
paths:
  - "**/ui/molecules/**/*.{jsx,tsx,vue,js,ts}"
  - "**/components/molecules/**/*"
  - "**/molecules/**/*"
---

# Molecule

## What is a Molecule?

Molecules are functional UI groups composed of multiple atoms working together for a single purpose—like a search bar (input + button + icon) or form field (label + input + error). They're reusable interface patterns.

## Key Principles

1. **Composition Over Creation**: Build molecules by composing existing atoms, don't recreate atom functionality inside molecules.

2. **Single Cohesive Purpose**: A molecule does one thing (search, form field, card header)—if it does multiple distinct things, it's probably an organism.

3. **Props Passthrough**: Molecules receive data and pass relevant props to child atoms. They orchestrate, not originate.

## Best Practices

✅ **DO**:
- Import and compose atoms from your atom library
- Keep molecules under 100 lines of code
- Handle layout/spacing between atoms
- Communicate via callbacks that carry a value (`onSearch(text)`), never the raw DOM event
- Keep the half-typed draft (or an open/closed flag) in local state; everything else arrives as props
- Check blank and format here; leave duplicates, limits and permissions to state or the server
- Maintain consistent atom usage across similar molecules

❌ **DON'T**:
- Connect to global state or stores
- Fetch data—molecules are presentational
- Include complex business logic
- Hardcode atom variations—accept as props
- Nest molecules more than one level deep

## Code Patterns

### Recommended

```jsx
// ui/molecules/SearchBar/SearchBar.component.jsx - Molecule composing atoms
import { useState } from 'react';
import Input from '../../atoms/Input/Input.component';
import Button from '../../atoms/Button/Button.component';

const SearchBar = ({ onSearch, placeholder }) => {
  const [text, setText] = useState('');
  const submit = (e) => { e.preventDefault(); onSearch(text.trim()); };

  return (
    <form onSubmit={submit}>
      <Input name="Search" value={text} placeholder={placeholder}
             onChange={(e) => setText(e.target.value)} />
      <Button className="button primary" type="submit">Search</Button>
    </form>
  );
};
```

### Avoid

```jsx
// ❌ WRONG - Molecule connected to store
const SearchBar = () => {
  const dispatch = useDispatch();
  const query = useSelector(state => state.search.query);
  // Molecules shouldn't connect to store!
};

// ✅ CORRECT - Receives data via props
const SearchBar = ({ query, onQueryChange, onSearch }) => (
  // Pure presentational component
);
```

## Related Terminologies

- **Atom** (UI) - Building blocks molecules are composed of
- **Organism** (UI) - Larger components that compose molecules
- **Component** (UI) - Generic term; molecules are presentational components
- **Events** (UI) - How molecules communicate user interactions

## Quality Gates

- [ ] Composed of existing atoms (not recreating): no raw `input`, `button`, `select`, `textarea` or `a`
- [ ] Single cohesive purpose
- [ ] No state management connections: nothing imported from `state/`, `containers/` or `organisms/`, not even a type
- [ ] No data fetching
- [ ] Handles layout between child atoms
- [ ] Uses callbacks for communication
- [ ] Atoms are wired together: a test finds the field by role and label, and both Enter and the button submit

**Source**: `/docs/ui/molecule.md`
