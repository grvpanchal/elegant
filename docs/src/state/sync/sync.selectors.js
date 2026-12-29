import { createSelector } from "reselect";
import { getUser } from "elegant/state/account/account.selectors.js";

const WHY = {
  missing: "your account's progress store is not set up on the server yet",
  offline: "your account cannot be reached right now",
  denied: "your account refused the sync",
  auth: "your sign-in needs renewing — sign in again",
  error: "the last sync failed",
};

const PILL = { synced: "Synced", syncing: "Syncing", unavailable: "Device only — sync unavailable" };

const clock = (at) => new Date(at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

/**
 * One answer to "where is my progress", so the dashboard, the account page and a
 * lesson can never disagree. `synced` is true only when the account really holds
 * what this browser has.
 */
export const getSync = createSelector([(state) => state.sync, getUser], ({ status, reason, at }, user) => {
  const pill = PILL[status] ?? "Device only";
  const answer = (tone, text) => ({ status, synced: status === "synced", tone, pill, text });
  if (status === "synced") return answer("pass", `Synced to your account at ${clock(at)}. Sign in anywhere and it is there.`);
  if (status === "syncing") return answer("info", "Syncing your progress with your account…");
  if (status === "unavailable") {
    return answer(
      "warn",
      `Device-only for now: ${WHY[reason] ?? WHY.error}. Everything is still saved in this browser and syncs once it can.`,
    );
  }
  if (user?.kind === "device") {
    return answer("info", `Device profile ${user.name}: progress is saved in this browser only.`);
  }
  if (status === "off") {
    return answer("info", "Progress is saved in this browser only — this deployment has no account sign-in.");
  }
  return answer("info", "Progress is saved in this browser only. Sign in to sync it to your account.");
});
