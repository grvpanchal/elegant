---
name: server-ssg
description: Static Site Generation — build-time HTML pre-rendering, generateStaticParams (App Router) or getStaticProps/getStaticPaths (Pages Router), a maximum age per value, ISR and on-demand refresh, and what an unlisted path does. Use when choosing SSG vs SSR for a route, tuning ISR revalidation, or handling dynamic-route pre-rendering for blogs, docs, and marketing pages.
when_to_use: Deciding SSG vs SSR vs CSR for a given page; listing static paths with generateStaticParams; deciding what an unlisted path answers; choosing how old each value on a static page may be and how it is refreshed.
paths:
  - "**/{app,pages}/**/*.{jsx,tsx,vue,md,mdx}"
  - "**/*static*.{js,ts}"
---

# SSG

## What is Static Site Generation?

SSG pre-renders pages at build time into static HTML files served from CDN. Every visitor gets the same file, so the server does no work per visit, and the content is as old as the last build or refresh.

## Key Principles

1. **Build-Time Rendering**: Pages generated during `npm run build`, not per request. All data fetched at build time.

2. **CDN Distribution**: Static files cached at edge locations globally. Zero server computation per request.

3. **ISR for Freshness**: Incremental Static Regeneration refreshes single pages without a full rebuild. The first visitor after the window still gets the old page. It needs something running after the build: a static host (GitHub Pages, `output: 'export'`) can only rebuild.

## Best Practices

✅ **DO**:
- Use SSG for blogs, docs, marketing pages, product catalogs
- Implement ISR for content that updates periodically
- List the paths of a dynamic route: `generateStaticParams`, or `getStaticPaths` in `pages/`
- Decide per value, not per page: how old may it be, and is it the same for everyone?
- State that maximum age in the data function
- Throw on a failed request and return `null` only for a 404: a failed build keeps the old site online
- Leverage CDN caching headers

❌ **DON'T**:
- Use SSG for highly personalized content
- Forget to decide what an unlisted path does (404, or render on first visit)
- Add `revalidate` to a site on a static host
- Read `cookies()` or `headers()` in a shared layout (every route below it depends on the visitor)
- Hide private content with a check in the browser: it is still in the file
- Print "3 days ago" or "open now" at build time
- Ignore build times for large sites (parallelize)
- Use SSG for real-time data

## Code Patterns

### Basic SSG (Next.js)

```jsx
// app/blog/[slug]/page.jsx (App Router)
export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map(({ slug }) => ({ slug }));
}

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  return <ArticleTemplate title={post.title} body={post.body} />;
}
```

The next two blocks are the Pages Router. In `app/`, `revalidate` becomes `export const revalidate`, or `"use cache"` with `cacheLife` when `cacheComponents` is on. Read `next.config` before choosing.

### ISR - Incremental Static Regeneration

```jsx
// pages/products/[id].js
export async function getStaticProps({ params }) {
  const product = await fetchProduct(params.id);
  
  return {
    props: { product },
    revalidate: 60  // Regenerate at most every 60 seconds
  };
}

export async function getStaticPaths() {
  const topProducts = await fetchTopProducts(100);
  
  return {
    paths: topProducts.map(p => ({ params: { id: p.id } })),
    fallback: 'blocking'  // Generate on-demand, wait for HTML
  };
}
```

### Fallback Strategies

```javascript
// fallback: false
// - Only pre-rendered paths work
// - Unknown paths → 404

// fallback: true
// - Unknown paths → show loading, generate in background
// - Use router.isFallback to show skeleton

// fallback: 'blocking'
// - Unknown paths → SSR once, then cache as static
// - No loading state needed
```

## SSG vs SSR Decision

| Use SSG When | Use SSR When |
|--------------|--------------|
| Content rarely changes | Content changes per request |
| Same for all users | Personalized per user |
| Its age can be stated in minutes or days | Must be right at the moment of the visit |
| High traffic | Lower traffic |
| Blog, docs, marketing | Dashboard, user profile |

## Related Terminologies

- **SSR** (Server) - Alternative: request-time rendering
- **Page** (Server) - Pages define static generation
- **ISR** - Incremental regeneration strategy
- **CDN** - Where static files are served from

## Quality Gates

- [ ] Appropriate use case for SSG
- [ ] Build time acceptable for site size
- [ ] The built HTML file contains the words a visitor should see (search the file, not the browser)
- [ ] The build's route table was compared: no static route turned `ƒ`
- [ ] Every cached value has a written maximum age, and the host is able to refresh it
- [ ] A build with the API unreachable fails
- [ ] Fallback strategy chosen
- [ ] Dynamic content handled appropriately

**Source**: `/docs/server/ssg.md`
