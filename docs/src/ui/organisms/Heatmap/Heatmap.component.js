/**
 * Twelve weeks of activity, a square a day, in weeks that start on Monday. The
 * squares are a picture, so the same days are in words above it and in a table
 * below it.
 */
import { html, nothing } from "lit-html";
import { addDays, dayKey, midnight } from "elegant/utils/dates.js";
import { RenderedElement } from "elegant/utils/rendered.js";
import { plural } from "elegant/utils/text.js";

const WEEKS = 12;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const levelOf = (count) => (count > 4 ? 4 : count > 2 ? 3 : count);

export default class Heatmap extends RenderedElement {
  static props = {
    history: "data", // { perDay: { "2026-05-01": 2 }, undated, streak: { current, longest } }
    today: "data", // a Date; now, unless a story says otherwise
  };

  /** Every square from the Monday eleven weeks ago to this Sunday. */
  days() {
    const today = midnight(this.today ?? new Date());
    const start = addDays(today, -((today.getDay() + 6) % 7) - (WEEKS - 1) * 7);
    return Array.from({ length: WEEKS * 7 }, (_, i) => {
      const day = addDays(start, i);
      return {
        day,
        count: this.history.perDay[dayKey(day)] ?? 0,
        isToday: day.getTime() === today.getTime(),
        isFuture: day > today,
      };
    });
  }

  /** A column carries its month's name when that month starts in it. */
  months(days) {
    let last = -1;
    return Array.from({ length: WEEKS }, (_, week) => {
      const first = days
        .slice(week * 7, week * 7 + 7)
        .find(({ day }) => day.getMonth() !== last && (week === 0 || day.getDate() <= 7));
      if (!first) return "";
      last = first.day.getMonth();
      return MONTHS[last];
    });
  }

  summary(active) {
    const { undated, streak } = this.history;
    const total = active.reduce((sum, { count }) => sum + count, 0);
    const old = undated
      ? ` ${plural(undated, "older completion")} ${undated === 1 ? "has" : "have"} no date and ${undated === 1 ? "is" : "are"} not shown.`
      : "";
    if (!total) return `No activity in the last 12 weeks yet — your next completion lights up today's square.${old}`;
    return (
      `${plural(total, "completion")} on ${plural(active.length, "day")} in the last 12 weeks. ` +
      `Current streak ${plural(streak.current, "day")}, longest ${plural(streak.longest, "day")}.${old}`
    );
  }

  template() {
    const days = this.days();
    const active = days.filter(({ count, isFuture }) => count && !isFuture);
    const summary = this.summary(active);
    return html`<p class="dash-section__lede">${summary}</p>
      <div class="heat" role="img" aria-label="Activity heatmap. ${summary} The same days are listed in the table below.">
        <div class="heat__days" aria-hidden="true">
          ${["Mon", "", "Wed", "", "Fri", "", ""].map((name) => html`<span>${name}</span>`)}
        </div>
        <div class="heat__scroll">
          <div class="heat__months" aria-hidden="true">${this.months(days).map((name) => html`<span>${name}</span>`)}</div>
          <div class="heat__grid">${days.map(cell)}</div>
        </div>
      </div>
      <div class="heat-legend" aria-hidden="true">
        <span>Less</span>${[0, 1, 2, 3, 4].map((level) => html`<span class="heat-cell" data-level=${level}></span>`)}<span
          >More</span
        >
      </div>
      ${active.length ? this.table(active) : nothing}`;
  }

  table(active) {
    return html`<details class="dash-table-toggle">
      <summary>Activity as a list</summary>
      <table class="dash-table">
        <caption class="sr-only">
          Completions per day, last 12 weeks
        </caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Completed</th>
          </tr>
        </thead>
        <tbody>
          ${active.toReversed().map(
            ({ day, count }) => html`<tr>
              <td>${day.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}</td>
              <td>${count}</td>
            </tr>`,
          )}
        </tbody>
      </table>
    </details>`;
  }
}

function cell({ day, count, isToday, isFuture }) {
  if (isFuture) return html`<span class="heat-cell heat-cell--future"></span>`;
  const what = count ? plural(count, "completion") : "nothing completed";
  return html`<span
    class="heat-cell ${isToday ? "is-today" : ""}"
    data-level=${levelOf(count)}
    title="${WEEKDAYS[day.getDay()]} ${day.getDate()} ${MONTHS[day.getMonth()]}: ${what}"
  ></span>`;
}
