---
title: Sign in
layout: default
slug: account
description: Sign in to Elegant and your progress follows you to any browser. You don't need an account to learn.
---
{%- comment -%}
Sign in, a sign-in link and a password reset share this card; one form shows at a time and the heading follows it
(ui/organisms/AuthPanel). Creating an account is its own page, /account/create/. Email links from either page
come back here (`redirect_to`), and this page also shows the signed-in account and the new-password form a reset
link opens.

Forking the site: the key the pages ship is Supabase's publishable key, safe in client code only while row-level
security is on. That is the setting to check first (supabase/README.md).
{%- endcomment -%}

{% capture more -%}
<details class="auth-more">
  <summary>Device profiles and backups</summary>

  <p>
    You don't need an account to learn: progress is saved in this browser. A device profile keeps it separate for
    each person on a shared computer. It lives in this browser only and isn't an account: there's no password,
    nothing is verified, and anyone using this browser can switch to it.
  </p>

  {% include device-profiles.html %}

  {% include progress-tracker.html all=true title="Question bank progress" reset=true %}
</details>
{%- endcapture %}
{% include sign-in.html more=more %}
