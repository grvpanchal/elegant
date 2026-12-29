---
layout: default
title: Curated lists
description: "Ordered sets of practice questions worth doing first: core fundamentals, UI components first, and the state management path."
---

# Curated lists

Ordered sets of questions worth doing first — no schedule, just the order. For a time-boxed plan instead, see the [study plans]({{ '/plans/' | relative_url }}).

<ul class="card-list card-list--row">
  {%- assign lists = site.data.lists | sort: "order" -%}
  {%- for list in lists -%}
  <li class="card">
    <h2 class="card__title"><a href="{{ '/lists/' | append: list.slug | append: '/' | relative_url }}">{{ list.title }}</a></h2>
    <p class="card__summary">{{ list.why }}</p>
    <p class="card__meta">{{ list.questions | size }} questions</p>
  </li>
  {%- endfor -%}
</ul>
