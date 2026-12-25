---
name: server-mfe
description: Micro-frontend architecture — independently deployable UI modules stitched together via Module Federation, import maps, or web components, with shared runtimes, versioned contracts, and events for cross-MFE comms. Use when splitting a monolith UI by team/domain, configuring a shell+remotes topology, or budgeting the size of a route built from several MFEs.
when_to_use: Splitting a UI by bounded context or team ownership; configuring Module Federation shared deps and remotes; choosing between MFE integration strategies (Module Fed vs web components vs iframes vs import maps); designing cross-MFE event communication.
paths:
  - "**/mfe/**/*.{jsx,tsx,js,ts}"
  - "**/remote/**/*.{js,ts}"
  - "**/shell/**/*.{js,ts}"
---

# Micro Frontend

## What are Micro Frontends?

Micro frontends are parts of one web app (ProductCatalog, Checkout, UserProfile) that separate teams build, release and roll back on their own, joined by a written contract. If the host has to rebuild to get a new version, it is a package. One team, or a messy codebase, needs folders and import rules instead.

## Key Principles

1. **Independent Deployment**: Each MFE deploys separately. Team A ships Checkout v2.3 without waiting for Team B's ProductCatalog release.

2. **Bounded Contexts**: MFE boundaries align with team/domain boundaries. Each MFE owns its UI, state, and API integration end-to-end.

3. **Shared Dependencies**: Share only what breaks when loaded twice, such as React in one tree. Every shared package is a version all teams must agree on.

## Best Practices

✅ **DO**:
- Define clear MFE boundaries by domain
- Share React as a singleton; measure before you share anything else
- Change a contract by addition: add the new name, remove the old one after the shells moved
- Implement centralized design system
- Set the size budget per route: the shell plus every MFE on it
- Give each MFE a timeout, an error boundary and a fallback in the shell

❌ **DON'T**:
- Create too many tiny MFEs (overhead)
- Allow framework proliferation without governance
- Rename or remove a public tag, property or event in one step (breaks the shell already in open tabs)
- Ignore global load time (sum of all MFEs)
- Forget shared auth/routing strategy
- Import another app's source or store, or talk through `window`
- Write to `<html>`, `<body>` or unprefixed storage keys and custom element names

## Code Patterns

### Module Federation Setup

```javascript
// Shell webpack.config.js
const ModuleFederationPlugin = require('webpack').container.ModuleFederationPlugin;

module.exports = {
  plugins: [
    new ModuleFederationPlugin({
      name: 'shell',
      remotes: {
        checkout: 'checkout@http://localhost:3001/remoteEntry.js',
        catalog: 'catalog@http://localhost:3002/remoteEntry.js'
      },
      shared: {
        react: { singleton: true, requiredVersion: '^19.0.0' },
        'react-dom': { singleton: true, requiredVersion: '^19.0.0' }
      }
    })
  ]
};

// MFE webpack.config.js
module.exports = {
  plugins: [
    new ModuleFederationPlugin({
      name: 'checkout',
      filename: 'remoteEntry.js',
      exposes: {
        './Cart': './src/Cart',
        './Checkout': './src/Checkout'
      },
      shared: {
        react: { singleton: true, requiredVersion: '^19.0.0' },
        'react-dom': { singleton: true, requiredVersion: '^19.0.0' }
      }
    })
  ]
};
```

### Shell Loading MFEs

```jsx
// Shell/App.jsx
import { lazy, Suspense } from 'react';

const CheckoutCart = lazy(() => import('checkout/Cart'));
const ProductCatalog = lazy(() => import('catalog/ProductGrid'));

function App() {
  return (
    <div className="shell">
      <Header /> {/* Shell-owned */}
      
      <Suspense fallback={<Skeleton />}>
        <Routes>
          <Route path="/products" element={<ProductCatalog />} />
          <Route path="/cart" element={<CheckoutCart />} />
        </Routes>
      </Suspense>
      
      <Footer /> {/* Shell-owned */}
    </div>
  );
}
```

### Events Between MFEs

An MFE reports to the shell, and the shell passes the value on. No global bus: nobody can see who listens to it.

```javascript
// MFE: announce it on its own element
this.dispatchEvent(new CustomEvent('item-added', { detail: { sku: '123', qty: 1 } }));

// Shell: the only listener
cartElement.addEventListener('item-added', (event) => updateCartBadge(event.detail));
```

## Integration Strategies

| Strategy | Shared Deps | Isolation | Complexity |
|----------|-------------|-----------|------------|
| Module Federation | ✅ Excellent | Medium | Medium |
| Web Components | ⚠️ Manual | High | High |
| Iframes | ❌ None | Maximum | Low |
| Import Maps | ✅ CDN-based | Medium | Low |

## Related Terminologies

- **App Shell** (Server) - Shell orchestrates MFEs
- **Router** (Server) - Routes to MFE components
- **Store** (State) - Shared vs isolated state
- **Component** (UI) - MFEs expose components

## Quality Gates

- [ ] Clear domain boundaries
- [ ] Shared dependencies configured
- [ ] Contract in a generated or typed file, and its diff only adds (`npm run build && git diff --exit-code src/components.d.ts`)
- [ ] Page still works with each MFE's address blocked
- [ ] Performance budget per route
- [ ] Communication pattern defined
- [ ] Design system shared

**Source**: `/docs/server/mfe.md`
