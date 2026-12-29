---
title: Practice
layout: default
slug: practice
description: The Frontend AI Harness question bank — quiz, coding, UI coding, system design and agent-harness practice across the UI, Server and State layers.
---

<h1>Question bank</h1>

<p class="practice-lede">
Every question is one file, one Agent Skill and one measurable outcome. Coding
questions run in the browser against the same tests the build runs under Node,
so "it passes" means the same thing here, in CI, and to an agent working on
your repository.
</p>

{% include progress-tracker.html all=true title="Question bank" reset=true %}

<app-filter-list noun="question">
<form class="practice-filters" role="search" aria-label="Filter questions">
  <label class="field">
    <span>Search</span>
    <input type="search" placeholder="binary search, hydration, selector…">
  </label>
  <label class="field">
    <span>Format</span>
    <select data-filter="format">
      <option value="">All formats</option>
      <option value="quiz">Quiz</option>
      <option value="coding">Coding</option>
      <option value="ui-coding">UI coding</option>
      <option value="system-design">System design</option>
      <option value="harness">Agent harness</option>
    </select>
  </label>
  <label class="field">
    <span>Difficulty</span>
    <select data-filter="difficulty">
      <option value="">Any difficulty</option>
      <option value="easy">Easy</option>
      <option value="medium">Medium</option>
      <option value="hard">Hard</option>
    </select>
  </label>
  <label class="field">
    <span>Layer</span>
    <select data-filter="layer">
      <option value="">All layers</option>
      <option value="ui">UI</option>
      <option value="server">Server</option>
      <option value="state">State</option>
    </select>
  </label>
  <label class="field">
    <span>Topic</span>
    <select data-filter="topic">
      <option value="">All topics</option>
      {%- assign all_topics = site.data.questions | map: "topics" | join: "," | split: "," | uniq | sort -%}
      {%- for t in all_topics -%}
      {%- if t != "" %}<option value="{{ t }}">{{ t }}</option>{% endif -%}
      {%- endfor -%}
    </select>
  </label>
  <button type="button" class="button button--secondary" data-clear>Clear</button>
  <output class="practice-filters__count">{{ site.data.questions | size }} questions</output>
</form>

<ul class="question-list">
  {%- for q in site.data.questions -%}
  <li class="question-row"
      data-format="{{ q.format }}"
      data-difficulty="{{ q.difficulty }}"
      data-layer="{{ q.layer }}"
      data-topic="{{ q.topics | join: ' ' }}"
      data-searchtext="{{ q.title | downcase | escape }} {{ q.summary | downcase | escape }} {{ q.topics | join: ' ' | downcase | escape }} {{ q.skill | escape }}">
    <label class="question-row__check">
      {% include progress-check.html key=q.slug %}
      <span class="sr-only">Mark {{ q.title }} done</span>
    </label>
    <a class="question-row__link" href="{{ '/practice/' | append: q.slug | append: '.html' | relative_url }}">{{ q.title }}</a>
    <span class="question-row__meta">
      <app-tag tone="{{ q.format }}">{{ q.format }}</app-tag>
      <app-tag tone="{{ q.difficulty }}">{{ q.difficulty }}</app-tag>
      <app-tag>{{ q.layer }}</app-tag>
      <app-tag>{{ q.minutes }} min</app-tag>
    </span>
  </li>
  {%- endfor -%}
</ul>

<p class="filter-list__empty" hidden>No question matches those filters yet.</p>
</app-filter-list>
