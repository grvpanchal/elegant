import { createSelector } from "reselect";

export const getEntries = (state) => state.progress.entries;

export const isDone = (state, key) => Boolean(state.progress.entries[key]);

export const getDoneCount = (state, keys) => keys.filter((key) => isDone(state, key)).length;

/** When a key was marked done, or null for not done or an old record with no date. */
export function getDoneAt(state, key) {
  const at = state.progress.entries[key];
  const time = typeof at === "string" ? Date.parse(at) : NaN;
  return Number.isNaN(time) ? null : new Date(time);
}

/** What a guest did here that whoever is signed in does not have yet. */
export const getGuestExtras = createSelector(
  [(state) => state.progress.guest, getEntries],
  (guest, entries) => Object.keys(guest).filter((key) => guest[key] && !entries[key]),
);
