/**
 * The dashboard's numbers: what there is to do on the site, read against what
 * this learner has done. Nothing is fetched and nothing is counted twice.
 */
import { createSelector } from "reselect";
import {
  DIFFICULTIES,
  FORMATS,
  LAYERS,
  byEase,
  labelOf,
  streaks,
} from "elegant/state/catalog/catalog.helper.js";
import { getEntries } from "elegant/state/progress/progress.selectors.js";
import { dayKey } from "elegant/utils/dates.js";

export const getCatalog = (state) => state.catalog;
export const getLinks = (state) => state.catalog.links;

const isDone = (entries) => (key) => Boolean(entries[key]);
const countDone = (keys, entries) => keys.filter(isDone(entries)).length;

const getLessons = createSelector([getCatalog], ({ courses }) =>
  courses.flatMap((course) => course.lessons.map((lesson) => ({ ...lesson, course }))),
);

/** Everything a progress key can name, by that key. */
const getByKey = createSelector([getCatalog, getLessons], ({ questions, plans }, lessons) => ({
  ...Object.fromEntries(plans.flatMap(({ items }) => items.map((item) => [item.ref, item]))),
  ...Object.fromEntries(lessons.map((lesson) => [lesson.key, lesson])),
  ...Object.fromEntries(questions.map((question) => [question.slug, question])),
}));

/** Completions with a date, newest first, and how many old ones have none. */
export const getHistory = createSelector([getEntries, getByKey], (entries, byKey) => {
  const dated = Object.entries(entries)
    .map(([key, at]) => ({ key, at: typeof at === "string" ? Date.parse(at) : NaN }))
    .filter(({ at }) => !Number.isNaN(at))
    .sort((a, b) => b.at - a.at)
    .map(({ key, at }) => ({ key, at: new Date(at), title: byKey[key]?.title ?? key, url: byKey[key]?.url }));
  const perDay = {};
  for (const { at } of dated) perDay[dayKey(at)] = (perDay[dayKey(at)] ?? 0) + 1;
  return { dated, perDay, undated: Object.keys(entries).length - dated.length, streak: streaks(perDay) };
});

/**
 * A term is mastered when everything linked to it is done: its lessons, and
 * every question tagged with it or written for its skill. A term with nothing
 * linked counts its own doc, ticked off as a reading in a plan.
 */
export const getTermMap = createSelector([getCatalog, getLessons, getEntries], ({ terms, questions }, lessons, entries) =>
  LAYERS.map(({ key: layer, label }) => {
    const chips = (terms[layer] ?? []).map(({ slug, title, url }) => {
      const ref = `${layer}/${slug}`;
      const linked = [
        ...lessons.filter(({ term }) => term === ref).map(({ key }) => key),
        ...questions
          .filter(({ topics, skill }) => topics?.includes(slug) || skill === `${layer}-${slug}`)
          .map((question) => question.slug),
      ];
      const keys = linked.length ? linked : [ref];
      const done = countDone(keys, entries);
      const isStarted = done > 0 || isDone(entries)(ref);
      const status = done === keys.length ? "mastered" : isStarted ? "started" : "none";
      return { slug, title, url, status, done, total: keys.length };
    });
    const having = (status) => chips.filter((chip) => chip.status === status).length;
    return { layer, label, terms: chips, mastered: having("mastered"), started: having("started") };
  }),
);

export const getStats = createSelector(
  [getCatalog, getLessons, getTermMap, getHistory, getEntries],
  ({ questions }, lessons, layers, { streak }, entries) => {
    const terms = layers.reduce((sum, layer) => sum + layer.terms.length, 0);
    return {
      questions: { value: countDone(questions.map(({ slug }) => slug), entries), label: `of ${questions.length} questions solved` },
      lessons: { value: countDone(lessons.map(({ key }) => key), entries), label: `of ${lessons.length} lessons complete` },
      terms: { value: layers.reduce((sum, { mastered }) => sum + mastered, 0), label: `of ${terms} terms mastered` },
      streak: { value: streak.current, label: `day streak · longest ${streak.longest}` },
    };
  },
);

/** The next step not done, following on from what was completed last. */
function nextAfter(key, { questions, plans, courses }, byKey, entries) {
  const open = (ref) => !entries[ref];
  const last = byKey[key];
  if (last?.course) {
    const course =
      [last.course, ...courses].find(({ lessons }) => lessons.some((lesson) => open(lesson.key))) ?? null;
    if (course) return { ...course.lessons.find((lesson) => open(lesson.key)), context: course.title };
  }
  const plan = plans.find(({ items }) => items.some(({ ref }) => ref === key) && items.some(({ ref }) => open(ref)));
  if (plan) return { ...plan.items.find(({ ref }) => open(ref)), context: `${plan.title} plan` };
  const unsolved = questions.filter(({ slug }) => open(slug)).sort(byEase);
  const question = unsolved.find(({ layer }) => layer === last?.layer) ?? unsolved[0];
  return question ? { ...question, context: `${labelOf(LAYERS, question.layer)} questions` } : null;
}

export const getContinue = createSelector(
  [getCatalog, getByKey, getHistory, getEntries],
  (catalog, byKey, { dated }, entries) => {
    const [firstKey] = Object.keys(entries);
    if (!firstKey) return null;
    const last = dated[0] ?? { key: firstKey, title: byKey[firstKey]?.title ?? firstKey, url: byKey[firstKey]?.url };
    return { last, next: nextAfter(last.key, catalog, byKey, entries), recent: dated.slice(0, 5) };
  },
);

/** The quickest unsolved questions in the layer with the least solved. */
export const getRecommendations = createSelector([getCatalog, getEntries], ({ questions }, entries) => {
  const layers = LAYERS.map(({ key, label }) => {
    const all = questions.filter(({ layer }) => layer === key);
    const done = countDone(all.map(({ slug }) => slug), entries);
    return { label, all, done, share: all.length ? done / all.length : 1 };
  });
  const [weakest] = layers
    .filter(({ all, done }) => done < all.length)
    .sort((a, b) => a.share - b.share || a.done - b.done);
  if (!weakest) return { layer: null, picks: [] };
  return {
    layer: weakest.label,
    done: weakest.done,
    total: weakest.all.length,
    isFirst: layers.every(({ done }) => done === 0),
    picks: weakest.all
      .filter(({ slug }) => !entries[slug])
      .sort(byEase)
      .slice(0, 3)
      .map((question) => ({ ...question, formatLabel: labelOf(FORMATS, question.format) })),
  };
});

export const getBreakdown = createSelector([getCatalog, getEntries], ({ questions }, entries) =>
  [
    { title: "By layer", facet: "layer", kinds: LAYERS },
    { title: "By format", facet: "format", kinds: FORMATS },
    { title: "By difficulty", facet: "difficulty", kinds: DIFFICULTIES },
  ].map(({ title, facet, kinds }) => ({
    title,
    bars: kinds
      .map(({ key, label }) => {
        const slugs = questions.filter((question) => question[facet] === key).map(({ slug }) => slug);
        return { label, done: countDone(slugs, entries), total: slugs.length };
      })
      .filter(({ total }) => total),
  })),
);

export const getCourseRows = createSelector([getCatalog, getEntries], ({ courses }, entries) =>
  courses.map(({ title, url, lessons }) => {
    const done = countDone(lessons.map(({ key }) => key), entries);
    const next = lessons.find(({ key }) => !entries[key]);
    const label = !done ? "Start course" : next ? `Continue: ${next.title}` : "Complete — review";
    return { title, url, done, total: lessons.length, unit: "lesson", action: { label, url: (next ?? lessons[0])?.url ?? url } };
  }),
);

export const getPlanRows = createSelector([getCatalog, getEntries], ({ plans }, entries) =>
  plans.map(({ title, url, items }) => {
    const done = countDone(items.map(({ ref }) => ref), entries);
    const next = items.find(({ ref }) => !entries[ref]);
    const action = next
      ? { label: `${done ? "Continue" : "Start"}: ${next.title}`, url: next.url }
      : { label: "Plan complete — print the certificate", url };
    return { title, url, done, total: items.length, unit: "step", action };
  }),
);
