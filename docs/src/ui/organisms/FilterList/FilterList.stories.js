import { html } from "lit-html";
import { expect } from "storybook/test";

const questions = [
  { title: "Action creators", layer: "state", minutes: 15 },
  { title: "Props and their defaults", layer: "ui", minutes: 10 },
  { title: "Hydration mismatch", layer: "server", minutes: 20 },
];

export default {
  title: "Organisms/FilterList",
  component: "app-filter-list",
  args: { noun: "question", rows: questions },
  argTypes: { noun: { description: "one of what is listed" } },
  render: ({ noun, rows }) => html`<app-filter-list noun=${noun}>
    <form class="practice-filters" role="search" aria-label="Filter ${noun}s">
      <label class="field"><span>Search</span><input type="search" /></label>
      <label class="field"
        ><span>Layer</span
        ><select data-filter="layer">
          <option value="">All layers</option>
          <option value="ui">UI</option>
          <option value="server">Server</option>
          <option value="state">State</option>
        </select></label
      >
      <button type="button" class="button button--secondary" data-clear>Clear</button>
      <output class="practice-filters__count">${rows.length} ${noun}s</output>
    </form>
    <ul class="question-list">
      ${rows.map(
        ({ title, layer, minutes }) => html`<li class="question-row" data-layer=${layer} data-searchtext=${title.toLowerCase()}>
          <a class="question-row__link" href="../practice/">${title}</a>
          <span class="question-row__meta"><app-tag>${layer}</app-tag> <app-tag>${minutes} min</app-tag></span>
        </li>`,
      )}
    </ul>
    <p class="filter-list__empty" hidden>No ${noun} matches those filters yet.</p>
  </app-filter-list>`,
};

export const Everything = {};
export const ByLayer = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.selectOptions(canvas.getByLabelText("Layer"), "ui");
    await expect(canvas.getAllByRole("listitem")).toHaveLength(1);
    await expect(canvas.getByRole("status")).toHaveTextContent("1 question");
    await userEvent.click(canvas.getByRole("button", { name: "Clear" }));
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
    await userEvent.type(canvas.getByLabelText("Search"), "hydra");
    await expect(canvas.getByRole("link")).toHaveTextContent("Hydration mismatch");
  },
};
export const NothingFound = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText("Search"), "quantum");
    await expect(canvas.getByText("No question matches those filters yet.")).toBeVisible();
  },
};
export const Phone = { globals: { viewport: { value: "phone" } } };
