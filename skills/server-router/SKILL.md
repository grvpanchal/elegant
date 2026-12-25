---
name: server-router
description: Client-side routing patterns — declarative route tables, dynamic segments, protected routes, lazy-loaded chunks, scroll restoration, and accessible focus management on navigation. Use when wiring React Router/Vue Router/Angular Router, adding an auth guard, or fixing missing 404/scroll-to-top behaviour.
when_to_use: Setting up or restructuring the route table; extracting params with useParams/useNavigate; adding ProtectedRoute/auth guards; lazy-loading route components; fixing scroll restoration or accessibility announcements on navigation.
paths:
  - "**/routes/**/*.{jsx,tsx,js,ts}"
  - "**/*Router*.{jsx,tsx}"
  - "**/*routes*.{js,ts}"
---

# Router

## What is a Router?

Client-side routers enable SPA navigation without page reloads by intercepting link clicks, updating URLs via History API, and rendering matching components. This creates app-like experiences with preserved state.

## Key Principles

1. **Intercept, Don't Reload**: Router prevents default link behavior, updates URL with `history.pushState()`, and renders new component—no server request.

2. **Route Configuration**: Declaratively map URL patterns to components. Dynamic segments (`:id`) extract parameters.

3. **Preserve Application State**: Unlike page reloads, navigation keeps Redux store, React state, and JavaScript context intact.

## Best Practices

✅ **DO**:
- Use declarative route configuration
- Implement lazy loading for route components
- Handle protected routes with guards
- Manage focus for accessibility on navigation
- Use the router's `Link` component instead of `<a>` for internal links
- Keep filter, sort, page and tab in the query string, and nowhere else
- Read path params in the page and pass them down as props; let containers read the query and navigate; give `src/ui` plain props only

❌ **DON'T**:
- Use `<a>` tags for internal navigation (causes reload)
- Forget scroll restoration on navigation
- Ignore loading states during lazy load
- Skip 404 handling (catch-all route)
- Guard a page in an effect after it is drawn, or treat a guard as the permission check
- Add nested paths while the build still uses a relative base (`base: './'`)
- Neglect accessibility (announce route changes)

## Code Patterns

### Basic Route Configuration

```jsx
// React Router 8: import from 'react-router'. The 'react-router-dom' package is gone.
import { BrowserRouter, Routes, Route, Link } from 'react-router';

function App() {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/products">Products</Link>
      </nav>
      
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<ProductList />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
```

### Dynamic Parameters

```jsx
// src/pages/ProductPage.jsx
import { useParams, useNavigate } from 'react-router';

function ProductDetail() {
  const { id } = useParams();  // Always a string: convert and check it before use
  const navigate = useNavigate();
  
  const handleBack = () => navigate(-1);  // Go back
  const handleHome = () => navigate('/');  // Programmatic navigation
  
  return (
    <div>
      <h1>Product {id}</h1>
      <button onClick={handleBack}>Back</button>
    </div>
  );
}
```

### Protected Routes

```jsx
// ProtectedRoute.jsx
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  
  return children;
}

// Usage
<Route 
  path="/dashboard" 
  element={
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  } 
/>
```

### Lazy Loading Routes

```jsx
import { lazy, Suspense } from 'react';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Settings = lazy(() => import('./pages/Settings'));

function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Suspense>
  );
}
```

### Scroll Restoration

```jsx
// ScrollToTop.jsx (with createBrowserRouter, render <ScrollRestoration /> instead)
function ScrollToTop() {
  const { pathname } = useLocation();
  const type = useNavigationType();
  
  useEffect(() => {
    if (type !== 'POP') window.scrollTo(0, 0);  // Back keeps its position
  }, [pathname]);  // type is read, not watched
  
  return null;
}

// Add to app
<BrowserRouter>
  <ScrollToTop />
  <Routes>...</Routes>
</BrowserRouter>
```

## Related Terminologies

- **Page** (Server) - Routes map to pages
- **SSR/SSG** (Server) - Server-side route handling
- **Authentication** (Server) - Protected routes
- **App Shell** (Server) - Router within shell

## Quality Gates

- [ ] Declarative route configuration
- [ ] Dynamic segments handled
- [ ] Protected routes for auth
- [ ] Lazy loading implemented, with an error boundary below the layout
- [ ] 404 catch-all route
- [ ] Accessibility (focus management)
- [ ] Refresh, Back, Forward and a pasted address give the view the URL describes
- [ ] The deployed host answers a deep link with 200, not 404
- [ ] No router hook in `src/ui`

**Source**: `/docs/server/router.md`
