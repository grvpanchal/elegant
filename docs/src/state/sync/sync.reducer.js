import initialSyncState from "elegant/state/sync/sync.initial.js";
import { STOP_SYNC, SYNC_PROGRESS, SYNC_PROGRESS_ERROR, SYNC_PROGRESS_SUCCESS } from "elegant/state/sync/sync.type.js";

export default function sync(state = initialSyncState, action) {
  switch (action.type) {
    case SYNC_PROGRESS:
      return { ...state, status: "syncing", reason: null };
    case SYNC_PROGRESS_SUCCESS:
      return { status: "synced", reason: null, at: action.payload.at };
    case SYNC_PROGRESS_ERROR:
      return { ...state, status: "unavailable", reason: action.error };
    case STOP_SYNC:
      return { ...initialSyncState, status: action.payload.status };
    default:
      return state;
  }
}
