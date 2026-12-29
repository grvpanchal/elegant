import { MARK_PROGRESS, READ_PROGRESS } from "elegant/state/progress/progress.type.js";

export const readProgress = (payload) => ({ type: READ_PROGRESS, payload });
export const markProgress = (key, done, entries) => ({ type: MARK_PROGRESS, payload: { key, done, entries } });
