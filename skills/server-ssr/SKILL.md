---
name: server-ssr
description: Server-Side Rendering (SSR) patterns — what runs on the server, in the browser or in both, client hydration, one store per request, and hydration-mismatch debugging. Use when adding SSR to a route, wiring Express/Next render pipelines, or choosing between SSR, SSG, and CSR.
when_to_use: Adding SSR to pages/server code; debugging hydration mismatches or "window is not defined" errors; deciding SSR vs SSG vs CSR; serialising initial state for client takeover.
paths:
  - "**/pages/**/*.{jsx,tsx,vue}"
  - "**/server/**/*.{js,ts}"
  - "**/*ssr*.{js,ts}"
---

# SSR

## What is Server-Side Rendering?

SSR generates fully-rendered HTML on the server for each request, delivering complete content instantly instead of blank pages that wait for JavaScript. The same component bodies then run again in the browser, so both runs must produce the same markup.

## Key Principles

1. **Server Renders, Client Hydrates**: Server generates HTML string, client "hydrates" it to make interactive. Same component code runs on both server and client.

2. **Data Fetching on Server**: In Next.js, an async Server Component in `app/`, or `getServerSideProps` in `pages/`. Never mix the two. Only named, serialisable fields cross to the browser, and everything that crosses is public.

3. **Time to First Paint**: Users see content immediately without waiting for JavaScript bundle to download, parse, and execute.

## Best Practices

✅ **DO**:
- Use SSR for SEO-critical and dynamic content pages
- Create the store inside the request handler, one per request
- Serialize state for hydration (avoid mismatches) and escape `<` in the JSON
- Take ids from `useId()` or from the data
- Decide 404 and redirects before the first Suspense fallback; the status is fixed once streaming starts
- Consider streaming SSR for large pages
- Cache SSR responses when possible

❌ **DON'T**:
- Use SSR for highly personalized, non-SEO pages (use CSR)
- Access browser APIs (window, document) during server render
- Branch markup on `typeof window`: it turns the crash into a mismatch
- Expect `"use client"` to skip the server render
- Over-use SSR when SSG would work (SSG is faster)
- Ignore server CPU costs per request

## Code Patterns

### Next.js SSR Pattern

```jsx
// pages/products/[id].js (Pages Router; in app/, the page is an async component)
export default function ProductPage({ product }) {
  return (
    <ProductTemplate
      hero={<ProductHero images={product.images} />}
      info={<ProductInfo data={product} />}
      reviews={<ReviewSection productId={product.id} />}
    />
  );
}

// Runs on server for EVERY request
export async function getServerSideProps({ params }) {
  const product = await fetch(`${API_URL}/products/${params.id}`)
    .then(r => r.json());
  
  if (!product) {
    return { notFound: true };
  }
  
  return {
    props: { product }  // Passed to component
  };
}
```

### Express SSR Setup

```javascript
// server.js
import express from 'express';
import { renderToString } from 'react-dom/server';
import App from './App';

const app = express();

app.get('/{*splat}', async (req, res) => {  // Express 5; '*' in Express 4
  // Fetch data on server
  const data = await fetchData(req.url);
  
  // Render to HTML string
  const html = renderToString(<App data={data} />);
  
  res.send(`
    <!DOCTYPE html>
    <html>
      <body>
        <div id="root">${html}</div>
        <script>
          window.__INITIAL_DATA__ = ${JSON.stringify(data).replace(/</g, '\\u003c')};
        </script>
        <script src="/client.js"></script>
      </body>
    </html>
  `);
});
```

### Client Hydration

```javascript
// client.js
import { hydrateRoot } from 'react-dom/client';
import App from './App';

// Reuse server data to avoid flash
const data = window.__INITIAL_DATA__;

hydrateRoot(
  document.getElementById('root'),
  <App data={data} />
);
```

## SSR vs SSG Decision

| Factor | SSR | SSG |
|--------|-----|-----|
| Data freshness | Real-time | Build-time |
| Performance | Good (server render) | Best (static CDN) |
| Server cost | Per request | Build only |
| Use case | HTML depends on the request and is needed before JS runs | Same HTML for everyone |

## Related Terminologies

- **Page** (Server) - Pages implement SSR data fetching
- **Template** (UI) - SSR fills templates with data
- **SSG** (Server) - Alternative: build-time rendering
- **Hydration** - Client-side activation of SSR HTML

## Quality Gates

- [ ] Data fetched in server-side function
- [ ] No browser APIs, clock or random values in a component body or at module top level
- [ ] A test in the `node` environment renders `<App />` twice and gets the same string
- [ ] `curl` output contains the page's main text
- [ ] State serialized for hydration, with `<` escaped
- [ ] No store or per-user value in a module variable
- [ ] No hydration warning in development
- [ ] Appropriate use case (not over-using SSR)

**Source**: `/docs/server/ssr.md`
