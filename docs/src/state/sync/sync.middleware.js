/** Whatever marks progress, the account hears about it. Nobody has to remember to. */
import { MARK_PROGRESS } from "elegant/state/progress/progress.type.js";
import { pushProgress } from "elegant/state/sync/sync.operations.js";

export const syncMiddleware =
  ({ dispatch }) =>
  (next) =>
  (action) => {
    const result = next(action);
    if (action.type === MARK_PROGRESS) dispatch(pushProgress(action.payload));
    return result;
  };
