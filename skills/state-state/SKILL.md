---
name: state-state
description: State-management fundamentals — deciding between local (useState), lifted, global (Redux/Zustand), server (React Query), and URL state; single-source-of-truth rules; unidirectional data flow. Use when choosing where a piece of data should live, refactoring prop-drilling, or introducing server-state caching.
when_to_use: Deciding local vs lifted vs global vs server vs URL state for new data; eliminating duplicated state; replacing manual fetch + useState with React Query/RTK Query; moving shareable filters into URL searchParams.
paths:
  - "**/state/**/*.{js,ts}"
  - "**/store/**/*.{js,ts}"
  - "**/*State*.{js,ts}"
---

# State

## What is State?

State is the memory of your application—any data that changes over time: user input, API responses, UI toggles, form values. Managing state means deciding what lives where (local vs global), keeping it synchronized, and making updates predictable.

## Key Principles

1. **Local vs Global**: Form input = local (useState). User auth = global (Redux). Over-globalizing creates complexity; under-globalizing causes prop drilling.

2. **Single Source of Truth**: Each piece of data should have one authoritative location. Avoid duplicating state across components.

3. **Unidirectional Data Flow**: State flows down (props), events flow up (callbacks). Predictable data flow makes debugging easier.

## Types of State

| Type | Location | Example | Tool |
|------|----------|---------|------|
| Local | Component | Input value, dropdown open | useState |
| Global | Store | User, theme, cart | Redux/Zustand |
| Server | Cache | API data | React Query/RTK Query |
| URL | Browser | Page, filters | React Router |
| Derived | Nowhere | Filtered list, count | Selector or render |

## Best Practices

✅ **DO**:
- Start with local state, lift up when needed
- Keep API data in one cache: a slice with loading and error state (as the templates do) or a query library, never both
- Keep state normalized in global store
- Derive computed values (don't store them)
- Point to an entity by id instead of keeping a second copy
- Use URL state for shareable state (filters, pagination)

❌ **DON'T**:
- Store everything in global state
- Duplicate state across components
- Store derived data (calculate with selectors)
- Mutate state directly
- Forget to handle loading/error states

## Code Patterns

### Local State (Component)

```jsx
// Single component state
function SearchInput() {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  
  return (
    <input
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      className={focused ? 'focused' : ''}
    />
  );
}
```

### Lifted State (Parent)

```jsx
// State shared between siblings
function ProductPage() {
  const [selectedSize, setSelectedSize] = useState(null);
  
  return (
    <>
      <SizeSelector 
        selected={selectedSize} 
        onSelect={setSelectedSize} 
      />
      <AddToCart 
        disabled={!selectedSize}
        size={selectedSize}
      />
    </>
  );
}
```

### Global State (Redux)

```javascript
// State needed across app
const userSlice = createSlice({
  name: 'user',
  initialState: { profile: null }, // signed in = profile !== null, derived
  reducers: {
    login(state, action) {
      state.profile = action.payload;
    },
    logout(state) {
      state.profile = null;
    }
  }
});
```

### Server State (React Query)

```jsx
// API data with caching
function UserProfile({ userId }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => api.getUser(userId),
    staleTime: 5 * 60 * 1000  // Treat as fresh for 5 minutes
  });
  
  if (isLoading) return <Skeleton />;
  if (error) return <Error message={error.message} />;
  
  return <Profile user={data} />;
}
```

### URL State

```jsx
// Shareable, bookmarkable state
function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filter = searchParams.get('filter') || 'all';
  const page = parseInt(searchParams.get('page') || '1');
  
  const setFilter = (newFilter) => {
    // The callback form keeps the page's other params
    setSearchParams((prev) => {
      prev.set('filter', newFilter);
      prev.set('page', '1');
      return prev;
    });
  };
  
  // URL: /products?filter=active&page=2
}
```

## State Decision Tree

```
Can it be computed from props or other state?
  Yes → Derive it, store nothing
  No → Does the server own it?
    Yes → Server state (one slice or query cache)
    No → Must a reload, a shared link or Back restore it?
      Yes → URL state (searchParams)
      No → Do several containers need it?
        Yes → Global state (a slice in the store)
        No → Local state (useState)
```

## Related Terminologies

- **Store** (State) - Centralized global state
- **Actions** (State) - Events that change state
- **Reducer** (State) - Functions that update state
- **Props** (UI) - Passing state to children

## Quality Gates

- [ ] Appropriate state location chosen
- [ ] No duplicated state
- [ ] Loading/error states handled
- [ ] Server state has exactly one cache
- [ ] Derived data computed, not stored: no count, total or filtered list in `*.initial.*`
- [ ] No effect or watcher whose only job is to copy props or state into state
- [ ] Every new value listed with its home before the code was written
- [ ] State is serializable

**Source**: `/docs/state/state.md`
