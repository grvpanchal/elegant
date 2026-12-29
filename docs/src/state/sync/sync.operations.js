/**
 * Mirrors progress to the signed-in account, and back.
 *
 * What this browser has stays the source of truth for the page: it has to keep
 * working signed out, offline, and in a fork with no accounts at all, and
 * ticking a checkbox must never wait for a network round trip.
 *
 * On a pull, rows this browser lacks are added with the time they were done, and
 * what the account lacks is pushed. Undoing something is a local act: it is not
 * propagated as a deletion of someone's work.
 *
 * It reads and writes one table, public.progress, which
 * supabase/migrations/0001_progress.sql creates with row-level security. Until
 * that has been run the API answers 404 and this reports "missing".
 */
import { getIdentity } from "elegant/state/account/account.selectors.js";
import { mergeProgress } from "elegant/state/progress/progress.operations.js";
import { getEntries } from "elegant/state/progress/progress.selectors.js";
import {
  stopSync,
  syncProgress,
  syncProgressError,
  syncProgressSuccess,
} from "elegant/state/sync/sync.actions.js";
import { forget, readJSON, writeJSON } from "elegant/utils/storage.js";

// Only a reason that will not fix itself within a visit is remembered, so the
// next pages in this tab do not each repeat a request that is known to fail.
const UNAVAILABLE_KEY = "elegant.sync.unavailable.v1";
const BACKOFF_MS = 10 * 60 * 1000;

const failSync = (reason) => (dispatch) => {
  if (["missing", "denied"].includes(reason)) {
    writeJSON(UNAVAILABLE_KEY, { reason, t: Date.now() }, "sessionStorage");
  }
  dispatch(syncProgressError(reason));
};

const canSync = (state) => getIdentity(state)?.provider === "supabase";

const finish = (result) => (dispatch) =>
  dispatch(result.ok ? syncProgressSuccess() : failSync(result.reason));

export const pullProgress = () => async (dispatch, getState, { identity }) => {
  if (!canSync(getState())) {
    dispatch(stopSync(identity.config.supabase ? "signed-out" : "off"));
    return;
  }
  const known = readJSON(UNAVAILABLE_KEY, null, "sessionStorage");
  if (known && Date.now() - known.t < BACKOFF_MS) {
    dispatch(syncProgressError(known.reason));
    return;
  }
  dispatch(syncProgress());
  const client = await identity.supabase();
  const result = await client.pull();
  if (!result.ok) {
    dispatch(failSync(result.reason));
    return;
  }
  // The person may have signed out while the request was under way.
  if (!canSync(getState())) return;
  dispatch(mergeProgress(result.rows));
  const missing = Object.entries(getEntries(getState())).filter(([slug]) => !result.rows[slug]);
  dispatch(
    finish(missing.length ? await client.push(missing.map(([slug, at]) => ({ slug, done: true, at }))) : { ok: true }),
  );
};

/** Try again now, whatever was remembered: the account page's button. */
export const retrySync = () => (dispatch) => {
  forget(UNAVAILABLE_KEY, "sessionStorage");
  return dispatch(pullProgress());
};

/**
 * Send one change. While sync is known not to work the change is safe here, and
 * the next pull that works pushes it with everything else.
 */
export const pushProgress = ({ key, done }) => async (dispatch, getState, { identity }) => {
  if (!canSync(getState()) || getState().sync.status === "unavailable") return;
  dispatch(syncProgress());
  const client = await identity.supabase();
  dispatch(finish(await client.push([{ slug: key, done, at: getEntries(getState())[key] }])));
};
