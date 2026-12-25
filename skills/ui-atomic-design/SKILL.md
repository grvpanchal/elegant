---
name: ui-atomic-design
description: Atomic-design methodology — five-level component hierarchy (Atoms → Molecules → Organisms → Templates → Pages) as a shared vocabulary and folder-structure convention. Use when organising a new UI library, deciding which folder a component belongs in, or onboarding a team to the atomic-design vocabulary.
when_to_use: Laying out an atoms/molecules/organisms/templates/pages folder structure; classifying a new component by level; resolving team debates about whether something is a molecule or organism; teaching the vocabulary.
paths:
  - "**/ui/**/*.{jsx,tsx,vue,js,ts}"
  - "**/components/**/*.{jsx,tsx,vue,js,ts}"
---

# Atomic Design

## What is Atomic Design?

Atomic Design is a methodology for creating UI component systems with five hierarchical levels: Atoms → Molecules → Organisms → Templates → Pages. It's a mental model for discussing and organizing component modularity.

## Key Principles

1. **Non-Linear Process**: Don't build all atoms first—work across levels simultaneously. The hierarchy is a classification system, not a workflow.

2. **Shared Vocabulary**: Use chemistry metaphor for team communication: "This card header is a molecule (avatar atom + title atom + menu atom)."

3. **Both Forest and Trees**: Drill down from pages to atoms, or build up from atoms to pages. See the whole system and individual pieces.

## Best Practices

✅ **DO**:
- Organize components by atomic level in folder structure
- Use consistent naming: `atoms/Button`, `molecules/SearchBar`, `organisms/Header`
- Build molecules from imported atoms (not recreating)
- Keep each level focused on its responsibility
- Let the path state the level (`src/ui/molecules/FilterGroup/`); no level comment in the file
- Run `ls src/ui/*` before adding a component, and reuse what is there

❌ **DON'T**:
- Rigidly follow "atoms first, then molecules" workflow
- Debate endlessly whether something is molecule or organism: take the lower level, and promote it when an import demands it
- Choose a level by file size; the job decides
- Import upwards: a component imports from its own level or a lower one (skipping a level downwards is fine)
- Put business logic in atoms
- Create atoms that are too specific to one use case
- Ignore the hierarchy entirely

## Hierarchy Reference

```
ATOMS        → Button, Input, Icon, Label, Image
  ↓            Single purpose, may draw other atoms
MOLECULES    → SearchBar, FormField, CardHeader, FilterGroup
  ↓            Composed of atoms, single function
ORGANISMS    → Header, ProductGrid, CommentSection, Footer
  ↓            Complex sections, stay presentational (a container connects them to state)
TEMPLATES    → ProductPageTemplate, BlogTemplate, DashboardLayout
  ↓            Page wireframes, content slots; import no component
PAGES        → iPhone15Page, BlogPost123, UserDashboard
               Real content filling templates
```

## Code Patterns

### Folder Structure

```
ui/
├── atoms/
│   ├── Button/
│   ├── Input/
│   └── Icon/
├── molecules/
│   ├── SearchBar/
│   ├── FormField/
│   └── CardHeader/
├── organisms/
│   ├── Header/
│   ├── ProductGrid/
│   └── Footer/
├── templates/
│   ├── ProductTemplate/
│   └── BlogTemplate/
├── skeletons/        # loading placeholders, not a level
└── theme.css
```

### Composition Pattern

```jsx
// Organism composed of molecules and atoms
import Logo from '../../atoms/Logo/Logo.component';
import SearchBar from '../../molecules/SearchBar/SearchBar.component';
import Navigation from '../../molecules/Navigation/Navigation.component';
import UserMenu from '../../molecules/UserMenu/UserMenu.component';

const Header = () => (
  <header className="header">
    <Logo />
    <Navigation />
    <SearchBar />
    <UserMenu />
  </header>
);
```

## Related Terminologies

- **Atom** (UI) - Smallest building blocks
- **Molecule** (UI) - Functional atom groups
- **Organism** (UI) - Complex feature sections
- **Template** (UI) - Page wireframe layouts
- **Page** (Server) - Templates with real data

## Quality Gates

- [ ] Components organized by atomic level
- [ ] Clear hierarchy in composition
- [ ] Imports point down: `atoms/` never imports `molecules/`, `organisms/` or `templates/`; `molecules/` never imports `organisms/` or `templates/`; `organisms/` never imports `templates/`
- [ ] Each level has appropriate responsibility
- [ ] No logic skipping levels (atoms don't fetch data)
- [ ] Team understands vocabulary

**Source**: `/docs/ui/atomic-design.md`
