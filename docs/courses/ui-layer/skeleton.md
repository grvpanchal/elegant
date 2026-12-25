---
title: "Skeleton: designing the loading state"
layout: lesson
course: ui-layer
slug: skeleton
term: ui/skeleton
skill: ui-skeleton
practice: skeleton-list
description: "Agents build the loaded screen and leave a spinner for the rest. Specify a skeleton that reserves the real layout and nothing jumps when data arrives."
insight: "A skeleton shows the shape of the content that is coming instead of a generic spinner, so waiting reads as loading rather than broken. Its real test is measurable: when data replaces the placeholder, nothing on the page should move."
---

## The state nobody asks for

Ask an agent for a user list and you get the list, rendered from data that is
already there. The loading state is whatever was quickest, usually a centred
spinner, and the first time the request is slow the spinner disappears, the
rows appear, and everything below them jumps down the page. The term doc
defines a skeleton as a placeholder drawn where content is still loading, taking
the same space the content will take. The space is what you are really building.

The templates ship one. `templates/chota-react-redux/src/ui/skeletons/Skeleton/Skeleton.component.jsx`
is an atom-sized block with `variant`, `height` and `width` props, styled by
`Skeleton.style.css` with a `skeleton-loading` animation between two greys and
`text` and `circle` variants. The `TodoList` organism renders three
`<Skeleton height="24px" />` blocks while `todoData.isContentLoading` is true,
and the real `TodoItems` otherwise. The organism decides which state to show.
The container only reports which one applies.

## What makes a skeleton correct

The doc's Common Mistakes are four ways to get it wrong:

1. **One boolean for four states.** With only `loading` to branch on, a failed
   request and an empty list both draw nothing. Loading, loaded, empty and error
   each need an answer.
2. **Starting as "not loading".** The flag turns on inside the effect that sends
   the request, so the first render says "No users yet."
3. **Returning nothing while you decide.** Drawing `null` for the first 200ms
   stops the flash and brings the jump back. Hold the space from the first frame
   and let CSS delay the shape.
4. **Hiding rows people are reading.** The skeleton is for the first load. During
   a refresh, the rows stay on screen.

The practice question asks for two things a reviewer can check in markup.
The placeholder rows carry `aria-hidden="true"` while the region announces
loading once through `aria-busy` and a polite live region. Without that, a
screen reader reads six empty list items. The shimmer is also gated behind
`prefers-reduced-motion`, because a repeating animation in peripheral vision is
a migraine trigger for some people. The template's
`Skeleton.style.css` animates unconditionally, so it is a fair first thing to
point an agent at.

The question's best trick is cheap to put in a prompt: let the skeleton reuse
the real row's class, so its height comes from the same CSS. A skeleton with
hand-tuned pixel heights drifts the first time someone changes the row's
padding.

## Brief the loading state

```text
While loading, render 6 UserCardSkeleton rows, the page size.
Reuse the .user-card class so each placeholder is the real row's height.
Placeholders are aria-hidden; the list has aria-busy and a polite status.
Shimmer only under prefers-reduced-motion: no-preference.
Hold the space from the first frame; show the shape after 200ms.
No layout shift when data arrives. Draw empty and error as states of their own.
```

Review against the `ui-skeleton` quality gates: the shape matches the final
content, the animation is subtle, and the Loading story is as tall as Default
with a full page of rows. Stories exist for Default, Loading, Empty and Error.
The skeleton is specific to the component rather than a generic grey box.
