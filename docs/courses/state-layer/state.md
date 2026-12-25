---
title: "State: decide where a value lives first"
layout: lesson
course: state-layer
slug: state
term: state/state
skill: state-state
practice: deep-clone
description: "Before an agent writes a reducer, classify every value as local, global, server or URL state. That one decision sizes everything after it."
insight: "State is the memory of your application. The first design decision is not which library to use but where each value lives: local, global, server or URL. An agent defaults to putting everything in the store, so classify each value before it writes a line."
---

## Four homes for a value

The [State]({{ '/state/state.html' | relative_url }}) doc and the `state-state` skill give a changing value one of four homes:

- **Local** state belongs to one component: an input's value, or whether a dropdown is open.
- **Global** (shared) state is needed by several containers: the signed-in user, the theme, a cart. This is what the store is for.
- **Server** state is data fetched from an API that has to stay in sync, which brings loading, caching and stale copies with it.
- **URL** state is shareable and bookmarkable: the page, the filters, the sort order.

A value you can compute has no home, because it is never stored.

The skill's decision tree is short enough to paste into a prompt. Take the first yes and stop. Can it be computed? Derive it. Does the server own it? Keep one copy, with its loading and error state. Should a reload, a shared link or the Back button restore it? Put it in the URL. Do several containers need it? Give it a slice. Anything left is local. Sharing comes late on purpose: API data is usually needed in several places, so if you ask about sharing first, every response looks like shared state.

## What the templates chose

Open `templates/chota-react-saga/src/state/` to see those decisions made. `rootReducer.js` combines three slices: `todo`, `filters` and `config`. The todo slice's initial state (`todo/todo.initial.js`) holds `todoItems` with its lifecycle flags `isLoading`, `isActionLoading`, `isContentLoading` and `error`. That is server state, stored next to its loading and error flags. In `chota-react-redux` the same field has no API behind it, so there the store owns the list. The visibility filter gets its own `filters` slice because the filter buttons and the list both read it. If the filtered view had to survive a refresh or a shared link, the decision tree would send it to the URL instead.

## The four mistakes agents make

The doc's Common Mistakes are what an agent writes when nobody steers it:

1. **A slice field for one component's business.** It adds `isDeleteDialogOpen` to the store, and the dialog is still open when the user comes back.
2. **An effect that keeps a copy in step.** It stores the filtered list beside the full one. Compute it instead, and the two can never drift apart.
3. **One entity in two caches.** It fetches with a query library, then copies the response into a slice.
4. **A prop copied into state.** It seeds a draft from a prop and adds an effect to notice when the prop changes.

Wherever a value lives, replace it instead of changing it in place, because React and Redux compare references. That is why the practice question has you clone data at the store's edge. When data comes from outside, copy it once on the way in, and never keep a reference that other code can still mutate.

## Brief an agent with it

Before you ask for a feature, list its values and where each one lives:

```text
State plan for the product list:
- search box text: local (SearchInput)
- signed-in user: global (store, user slice)
- products: server state, with loading and error tracked
- category filter and page: URL search params
Derive counts and totals in selectors; store none of them.
```

Then review the diff against the skill's quality gates:

- No value is stored in two places.
- Derived data is computed, not stored.
- Loading and error states are handled.
- Everything in the store can be serialised.
