---
title: Study plans
layout: default
slug: plans
description: Curated study plans over the Frontend AI Harness question bank — one week, one month, three months, and a curated shortlist.
---

<h1>Study plans</h1>

<p class="plans-lede">
A plan is an ordered list of questions and readings with a declared time
budget: its steps add up to the hours it promises.
</p>

<ul class="card-list">
  {%- for plan in site.data.plans -%}
  <li class="card">
    <h2 class="card__title">
      <a href="{{ '/plans/' | append: plan.slug | append: '.html' | relative_url }}">{{ plan.title }}</a>
    </h2>
    <p class="card__summary">{{ plan.summary }}</p>
    <p class="card__meta">{{ plan.budget_minutes }} minutes · {{ plan.items | size }} steps</p>
    {%- assign plan_keys = plan.items | map: "ref" | join: " " -%}
    {% include progress-tracker.html keys=plan_keys %}
  </li>
  {%- endfor -%}
</ul>

<p>Finished one? <a href="{{ '/plans/certificate.html' | relative_url }}">Print your certificate</a>.</p>

