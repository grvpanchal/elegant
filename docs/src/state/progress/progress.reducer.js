import initialProgressState from "elegant/state/progress/progress.initial.js";
import { MARK_PROGRESS, READ_PROGRESS } from "elegant/state/progress/progress.type.js";

export default function progress(state = initialProgressState, action) {
  switch (action.type) {
    case READ_PROGRESS:
      return { ...state, ...action.payload };
    case MARK_PROGRESS:
      return { ...state, entries: action.payload.entries };
    default:
      return state;
  }
}
