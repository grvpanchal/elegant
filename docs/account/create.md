---
title: Create your account
layout: default
permalink: /account/create/
slug: account-create
description: Create a free Elegant account and your progress follows you to any browser.
---
{%- comment -%}
Sign-up only; signing in is /account/. The confirmation email's link goes back to /account/ (`redirect_to`), which
signs the learner in. The component is the sign-in page's (ui/organisms/AuthPanel): it runs the forms a page has.
{%- endcomment -%}

{% include sign-up.html %}
