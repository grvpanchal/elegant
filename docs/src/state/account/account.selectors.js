import { createSelector } from "reselect";

const getAccount = (state) => state.account;

export const getNotice = (state) => state.account.notice;
export const getPendingForm = (state) => state.account.pendingForm;
export const getProviders = (state) => state.account.providers;
export const isRecovering = (state) => state.account.recovering;

/** Signed in with a credential, or null. A device profile is not that. */
export const getIdentity = (state) => state.account.identity;

export const getProfiles = createSelector([(state) => state.account.profiles], (profiles) => Object.values(profiles));

/**
 * Whoever is here, verified or not, or null for a guest. `kind` says which, so
 * a typed name is never mistaken for an account.
 */
export const getUser = createSelector([getAccount], ({ identity, profiles, activeId }) => {
  if (identity) return { ...identity, kind: "account" };
  const profile = profiles[activeId];
  return profile ? { ...profile, kind: "device" } : null;
});

/** Whose progress and receipts are current. A guest has the unnamed store. */
export const getNamespace = (state) => getUser(state)?.id ?? "";
