import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { streaks } from "elegant/state/catalog/catalog.helper.js";
import {
  getBreakdown,
  getContinue,
  getCourseRows,
  getHistory,
  getRecommendations,
  getStats,
  getTermMap,
} from "elegant/state/catalog/catalog.selectors.js";

const question = (slug, layer, difficulty, rest) => ({
  slug, layer, difficulty, title: slug, url: `/practice/${slug}.html`, format: "quiz", minutes: 5, topics: [], ...rest,
});
const catalog = {
  questions: [
    question("props", "ui", "medium", { topics: ["props"] }),
    question("atoms", "ui", "easy", { skill: "ui-atom" }),
    question("store", "state", "easy"),
    question("cache", "server", "hard"),
  ],
  plans: [{ title: "One week", url: "/plans/one-week.html", items: [{ ref: "atoms", title: "atoms", url: "/a" }, { ref: "ui/theme", title: "Read: Theme", url: "/t" }] }],
  courses: [{ title: "UI", url: "/courses/ui/", lessons: [
    { key: "lesson:ui/atom", term: "ui/atom", title: "Atom", url: "/courses/ui/atom.html" },
    { key: "lesson:ui/props", term: "ui/props", title: "Props", url: "/courses/ui/props.html" },
  ] }],
  terms: { ui: [{ slug: "atom", title: "Atom" }, { slug: "props", title: "Props" }, { slug: "theme", title: "Theme" }], server: [], state: [] },
  links: {},
};
const withDone = (entries) => ({ catalog, progress: { entries, guest: {} } });
const at = (day, hour = 9) => new Date(2026, 4, day, hour).toISOString();

describe("a streak", () => {
  const today = new Date(2026, 4, 10, 8);
  it("lasts until the end of a day with nothing done yet", () => {
    assert.deepEqual(streaks({ "2026-05-08": 1, "2026-05-09": 3 }, today), { current: 2, longest: 2 });
  });
  it("ends after a day missed", () => {
    assert.deepEqual(streaks({ "2026-05-01": 1, "2026-05-02": 1, "2026-05-03": 1, "2026-05-08": 1 }, today), { current: 0, longest: 3 });
  });
});

describe("a term", () => {
  const status = (entries) => Object.fromEntries(getTermMap(withDone(entries))[0].terms.map((term) => [term.slug, term.status]));
  it("is started by part of what teaches it, and mastered by all of it", () => {
    assert.equal(status({ atoms: at(1) }).atom, "started");
    assert.equal(status({ atoms: at(1), "lesson:ui/atom": at(1) }).atom, "mastered");
  });
  it("with nothing to practise is mastered by reading it", () => {
    assert.equal(status({ "ui/theme": true }).theme, "mastered");
  });
});

describe("what to do next", () => {
  it("is nothing before anything is done", () => assert.equal(getContinue(withDone({})), null));

  it("carries on with the course of the last lesson", () => {
    const { last, next, recent } = getContinue(withDone({ store: at(1), "lesson:ui/atom": at(2) }));
    assert.equal(last.title, "Atom");
    assert.equal(next.title, "Props");
    assert.deepEqual(recent.map(({ title }) => title), ["Atom", "store"]);
  });

  it("carries on with the plan of the last question", () => {
    assert.deepEqual(getContinue(withDone({ atoms: at(1) })).next.context, "One week plan");
  });

  it("recommends the easiest questions of the weakest layer", () => {
    const { layer, picks } = getRecommendations(withDone({ store: at(1), cache: at(1) }));
    assert.equal(layer, "UI");
    assert.deepEqual(picks.map(({ slug }) => slug), ["atoms", "props"]);
  });

  it("has nothing to recommend when the bank is finished", () => {
    assert.equal(getRecommendations(withDone({ props: 1, atoms: 1, store: 1, cache: 1 })).layer, null);
  });
});

describe("the totals", () => {
  const state = withDone({ props: at(1), "lesson:ui/atom": at(1), "ui/theme": true, "deleted-question": at(1) });
  it("count only what the site still has", () => {
    const { questions, lessons, terms } = getStats(state);
    assert.deepEqual([questions.value, lessons.value, terms.value], [1, 1, 1]);
    assert.deepEqual(getBreakdown(state)[0].bars[0], { label: "UI", done: 1, total: 2 });
    assert.equal(getCourseRows(state)[0].action.label, "Continue: Props");
  });
  it("own up to old records that have no date", () => assert.equal(getHistory(state).undated, 1));
});
