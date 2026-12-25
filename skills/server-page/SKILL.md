---
name: server-page
description: Page components — the thin route-level composition layer that binds a route to a layout template and the containers it hosts. In the elegant SPA templates a page is pure composition (no data fetching); in a Next.js App Router page it also awaits params, sets the metadata and answers notFound(). Use when creating a new route, composing containers inside a layout, or reviewing whether a page is doing template-level work it shouldn't.
when_to_use: Adding a new route/page file; composing containers inside a layout template; setting the title and the not-found answer for a route; reading path parameters and passing them to containers; keeping pages thin and templates dumb.
paths:
  - "**/{pages,views}/**/*.{js,jsx,ts,tsx,vue}"
  - "**/app/**/*.{jsx,tsx}"
---

# Page

## What is a Page?

A page is the thin composition layer that maps a route to a layout template and the containers that fill it. In the elegant SPA templates a page composes containers inside a layout — it does **not** fetch data; state reaches the UI through containers. (`HomePage` in `chota-angular-ngrx` dispatches its load action itself: an exception, not the pattern.) In a Next.js app a page also awaits the record that decides its title or its 404.

```jsx
// src/pages/index.jsx (elegant SPA) — route-level composition of containers in a layout
import SiteHeaderContainer from '../containers/SiteHeaderContainer';
import TodoFiltersContainer from '../containers/TodoFiltersContainer';
import TodoListContainer from '../containers/TodoListContainer';
import Layout from '../ui/templates/Layout/Layout.component';

export default function HomePage() {
  return (
    <Layout>
      <SiteHeaderContainer />
      <TodoListContainer />
      <TodoFiltersContainer />
    </Layout>
  );
}
```

## Key Principles

1. **Template + Containers = Page**: Templates define structure (slots/layout); pages fill those slots with containers (elegant SPA) or fetched data (Next.js). Same template, different pages.

2. **Data Fetching Boundary (Next.js)**: In the App Router the page is an async component: `await params`, load the record, call `notFound()` when it is missing, export `generateMetadata`. `getServerSideProps` and `getStaticProps` belong to the older `pages/` directory. Never mix the two. In the elegant SPA templates data flows in via containers instead.

3. **Route Mapping**: One page file serves every URL its pattern matches, and in a client-side router it stays mounted when only the parameter changes. Only the page reads path parameters; it passes them down as props, with `key={id}` on the container.

## Best Practices

✅ **DO**:
- Keep pages thin: read the path parameters, choose the template, place the containers
- Use appropriate rendering strategy (SSR/SSG/ISR) per page
- Handle 404/error cases in data fetching
- Pass only needed props to templates
- Use file-based routing conventions

❌ **DON'T**:
- Put complex UI logic in pages (that's template's job)
- Fetch data in templates, or use state and store hooks in pages (that's a container's job)
- Duplicate template code across pages
- Ignore SEO metadata (title, description)
- Mix rendering strategies inappropriately

## Code Patterns

### Page in the elegant templates

```jsx
// src/pages/TodoPage.jsx
import { useParams } from 'react-router';
import Layout from '../ui/templates/Layout/Layout.component';
import TodoContainer from '../containers/TodoContainer';

export default function TodoPage() {
  const { todoId } = useParams(); // a string; React Router keeps this page mounted
  return (
    <Layout>
      <TodoContainer key={todoId} todoId={todoId} />
    </Layout>
  );
}
```

### Page in Next.js (App Router)

```jsx
// app/products/[id]/page.jsx
import { cache } from 'react';
import { notFound } from 'next/navigation';
import ProductTemplate from '@/ui/templates/ProductTemplate';
import { fetchProduct } from '@/services/productService';

const getProduct = cache(fetchProduct); // one load for the title and the body

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = await getProduct(id);
  return { title: product?.name ?? 'Not found', description: product?.description };
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();
  return <ProductTemplate product={product} />;
}
```

Add `generateStaticParams` when the paths are known at build time. See `server-ssg` for how old such a page may get, and `server-ssr` for what may cross to the browser.

## Template vs Page

| Template | Page |
|----------|------|
| Reusable layout | Specific instance |
| Receives props | Reads path parameters, places containers |
| No data fetching | Next.js: awaits the record behind its title or 404 |
| Structure-focused | Content-focused |
| `ProductTemplate` | `/products/iphone-15` |

## Related Terminologies

- **Template** (UI) - Pages fill templates with data
- **SSR/SSG** (Server) - How pages get their data
- **Router** (Server) - Maps URLs to pages
- **Container** (Server) - Pages can use container pattern

## Quality Gates

- [ ] No state, store hook or request in a page: `grep -rnE "use(State|Effect|Selector|Dispatch)|fetch\(" src/pages` prints nothing
- [ ] Following a link from one id to another changes the title, the content and the request
- [ ] Appropriate rendering strategy chosen
- [ ] 404/error cases handled, and "not found" never shows while loading
- [ ] Every page sets its own title (one string) and description
- [ ] Props are minimal and focused

**Source**: `/docs/server/page.md`
