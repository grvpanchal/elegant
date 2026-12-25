---
name: server-app-shell
description: App Shell architecture — what every route shares and can draw before data arrives (providers, header, nav, error and loading boundaries), optionally cached by a service worker. Use when changing the root layout or App.jsx, adding a global provider, placing error or Suspense boundaries, or caching the shell for a PWA.
when_to_use: Changing App.jsx, the root layout or the entry file; deciding whether a provider belongs at the root or in one page; placing error and Suspense boundaries; reviewing a feature diff that touches the shell; deciding whether to cache the shell for a PWA.
paths:
  - "**/shell/**/*.{jsx,tsx,js,ts}"
  - "**/layout/**/*.{jsx,tsx}"
  - "**/app/**/*.{jsx,tsx}"
  - "**/App.{jsx,tsx,js,ts,vue}"
  - "**/app.{component,config}.ts"
---

# App Shell

## What is an App Shell?

App Shell is what every route shares and can draw before data arrives: providers, header, navigation, error and loading boundaries. In the templates it is `App.jsx`, or `app.config.ts` with `app.component.ts`. Caching it with a service worker is a separate decision, made for a PWA.

## Key Principles

1. **Separate Static Shell from Dynamic Content**: The shell is the same for every user and URL. Content is fetched by the page that shows it.

2. **Never Wait**: Every provider renders its children on the first render. "Not known yet" is a value it passes down.

3. **Instant Perceived Load**: Show shell immediately with skeleton content. Fill with data as it arrives.

## Best Practices

✅ **DO**:
- Put ErrorBoundary and Suspense around the page, below the header
- Import `theme.css` after `chota.css`, and keep the provider order
- Inline critical CSS in `<head>`
- Use skeleton screens while content loads
- If you cache the shell, serve HTML and hashed scripts from the same build
- Prioritize above-fold content

❌ **DON'T**:
- Include personalized content in shell
- Return a spinner from a provider while a request is pending
- Mount a provider at the root for one page's state
- Edit the shell as part of a feature task
- Cache API responses with shell (different strategy)
- Block render on non-critical resources

## Code Patterns

### App Shell Component

```jsx
// AppShell.jsx
const AppShell = ({ path, children }) => (
  <div className="app-shell">
    <Header />          {/* Static - cached */}
    <Navigation />      {/* Static - cached */}
    
    <main className="app-shell__content">
      <ErrorBoundary resetKeys={[path]} fallback={<PageError />}>
        <Suspense fallback={<ContentSkeleton />}>
          {children}      {/* Dynamic - loaded per route */}
        </Suspense>
      </ErrorBoundary>
    </main>
    
    <Footer />          {/* Static - cached */}
  </div>
);
```

### Service Worker Caching (PWA only)

```javascript
// sw.js, built with vite-plugin-pwa (injectManifest)
import { precacheAndRoute, createHandlerBoundToURL } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';

// The build writes this list. Never type a file name into it: hashed names change on every deploy.
precacheAndRoute(self.__WB_MANIFEST);

// Page loads get the precached shell, so the HTML always matches its scripts.
// API calls are not page loads. They go to the network, and errors go to the app.
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html'), { denylist: [/^\/api\//] }));
```

A new version waits until the user accepts it. See `server-pwa` for the update flow.

### Critical CSS Inlining

```html
<!DOCTYPE html>
<html>
<head>
  <style>
    /* Critical CSS inlined (~5KB) */
    .header { display: flex; height: 60px; background: #fff; }
    .nav { display: flex; gap: 1rem; }
    .skeleton { 
      background: linear-gradient(90deg, #f0f0f0, #e0e0e0, #f0f0f0);
      animation: shimmer 1.5s infinite;
    }
  </style>
  
  <!-- Non-critical CSS loaded async -->
  <link rel="preload" href="/styles/main.css" as="style" 
        onload="this.onload=null;this.rel='stylesheet'">
</head>
<body>
  <div id="root"></div>
  <script src="/scripts/app.js" defer></script>
</body>
</html>
```

### Offline Fallback

```jsx
// OfflinePage.jsx - Cached for offline access
const OfflinePage = () => (
  <div className="offline-page">
    <h1>You're Offline</h1>
    <p>Check your internet connection and try again.</p>
    <button onClick={() => window.location.reload()}>
      Retry
    </button>
  </div>
);
```

## Related Terminologies

- **PWA** - App Shell is core PWA pattern
- **Template** (UI) - Shell is the root template
- **Skeleton** (UI) - Used in shell while loading
- **Router** (Server) - Routes within shell

## Quality Gates

- [ ] Header visible while every request hangs
- [ ] Header still there when the page crashes
- [ ] Header is the same DOM node after navigation
- [ ] No early return in a provider: `grep -rnE "fetch\(|await |[lL]oading" src/App.jsx src/utils/providers`
- [ ] Skeleton screens for loading
- [ ] If cached: nothing personal in it, versioned assets, offline fallback page

**Source**: `/docs/server/app-shell.md`
