/** Names and order, for reading progress against the catalog. All of it is pure. */
import { addDays, dayKey, midnight } from "elegant/utils/dates.js";

const DAY = 86_400_000;

export const LAYERS = [
  { key: "ui", label: "UI" },
  { key: "server", label: "Server" },
  { key: "state", label: "State" },
];
export const FORMATS = [
  { key: "coding", label: "Coding" },
  { key: "ui-coding", label: "UI coding" },
  { key: "quiz", label: "Quiz" },
  { key: "system-design", label: "System design" },
  { key: "harness", label: "Agent harness" },
];
export const DIFFICULTIES = [
  { key: "easy", label: "Easy" },
  { key: "medium", label: "Medium" },
  { key: "hard", label: "Hard" },
];

export const labelOf = (list, key) => list.find((entry) => entry.key === key)?.label ?? key;

const rank = ({ difficulty }) => DIFFICULTIES.findIndex(({ key }) => key === difficulty);
export const byEase = (a, b) => rank(a) - rank(b) || a.minutes - b.minutes;

/** The run of days that reaches today, and the longest one ever. */
export function streaks(perDay, today = new Date()) {
  // A streak lasts until the end of today, so an empty today starts the count
  // from yesterday.
  let cursor = perDay[dayKey(today)] ? midnight(today) : addDays(today, -1);
  let current = 0;
  for (; perDay[dayKey(cursor)]; cursor = addDays(cursor, -1)) current += 1;

  let longest = 0;
  let run = 0;
  let previous = null;
  for (const key of Object.keys(perDay).sort()) {
    const [year, month, date] = key.split("-").map(Number);
    const day = new Date(year, month - 1, date);
    run = previous && Math.round((day - previous) / DAY) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = day;
  }
  return { current, longest };
}
