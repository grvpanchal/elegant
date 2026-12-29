import { html } from "lit-html";
import { create, lines, part } from "#storybook/parts.js";
import { Continue } from "elegant/ui/organisms/ContinueCard/ContinueCard.stories.js";
import heatmap from "elegant/ui/organisms/Heatmap/Heatmap.stories.js";
import rows from "elegant/ui/organisms/ProgressRows/ProgressRows.stories.js";
import { Started } from "elegant/ui/organisms/ProgressStats/ProgressStats.stories.js";
import recommendations from "elegant/ui/organisms/Recommendations/Recommendations.stories.js";

const section = (title, body, isCard = false) => html`<section class="dash-section${isCard ? " dash-card" : ""}">
  <h2 class="dash-section__title">${title}</h2>
  ${body}
</section>`;

const page = (stats, next, picks, activity, courses) => html`<div class="dash">
  <header class="dash__head"><h1>Dashboard</h1></header>
  ${section("Progress at a glance", stats)}
  <div class="dash-pair">${section("Continue where you left off", next, true)} ${section("Recommended next", picks, true)}</div>
  ${section("Activity, last 12 weeks", activity)} ${section("Courses", courses)}
</div>`;

/** The same sections filled by the organisms' own stories. */
export default {
  title: "Templates/Dashboard",
  render: () =>
    page(
      part("progress-stats", Started.args),
      create("app-continue-card", Continue.args),
      create(recommendations.component, recommendations.args),
      create(heatmap.component, heatmap.args),
      create(rows.component, rows.args),
    ),
};

export const Filled = {};
/** What the server sends, until the browser has worked out the rest. */
export const Loading = { render: () => page(part("progress-stats"), lines(), lines(), lines(), lines()) };
export const Phone = { globals: { viewport: { value: "phone" } } };
