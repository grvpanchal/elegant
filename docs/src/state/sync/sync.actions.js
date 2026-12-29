import { STOP_SYNC, SYNC_PROGRESS, SYNC_PROGRESS_ERROR, SYNC_PROGRESS_SUCCESS } from "elegant/state/sync/sync.type.js";

export const syncProgress = () => ({ type: SYNC_PROGRESS });
export const syncProgressSuccess = (at = new Date().toISOString()) => ({ type: SYNC_PROGRESS_SUCCESS, payload: { at } });
export const syncProgressError = (reason) => ({ type: SYNC_PROGRESS_ERROR, error: reason });
export const stopSync = (status) => ({ type: STOP_SYNC, payload: { status } });
