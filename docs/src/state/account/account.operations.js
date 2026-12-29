import {
  clearNotice,
  readProfiles,
  setIdentity,
  submitForm,
  submitFormError,
  submitFormSuccess,
} from "elegant/state/account/account.actions.js";
import { parseExport, profileId, toProfiles } from "elegant/state/account/account.helper.js";
import { getIdentity, getUser } from "elegant/state/account/account.selectors.js";
import { loadProgress, mergeProgress, writeProgress } from "elegant/state/progress/progress.operations.js";
import { getEntries } from "elegant/state/progress/progress.selectors.js";
import { loadReceipts } from "elegant/state/purchases/purchases.operations.js";
import { pullProgress, retrySync } from "elegant/state/sync/sync.operations.js";
import { download } from "elegant/utils/download.js";
import { takeLink } from "elegant/utils/identity/link.js";
import { forget, readJSON, writeJSON } from "elegant/utils/storage.js";
import { plural } from "elegant/utils/text.js";

const PROFILES_KEY = "elegant.accounts.v1";
const SESSION_KEYS = { supabase: "elegant.supabase.session.v1", oidc: "elegant.oidc.session.v1" };

export { clearNotice };

/** Progress and receipts belong to a person, so a new person means new ones. */
const changePerson = () => (dispatch) => {
  dispatch(loadProgress());
  dispatch(loadReceipts());
  dispatch(pullProgress());
};

const adoptIdentity = (dispatch) => (identity, recovering) => {
  dispatch(setIdentity(identity, recovering));
  dispatch(changePerson());
};

const getClient = ({ identity }, dispatch) => identity.supabase(adoptIdentity(dispatch));
const getOidc = ({ identity }, dispatch) => identity.oidc(adoptIdentity(dispatch));

// ------------------------------------------------------------ the session
/** What this browser has saved. Nothing here waits for the network. */
export const loadProfiles = () => (dispatch) => {
  dispatch(readProfiles(toProfiles(readJSON(PROFILES_KEY))));
  dispatch(loadProgress());
  dispatch(loadReceipts());
};

/**
 * On every page load: show what this browser knows at once, then verify the
 * stored session, or the one an email link just brought. Every page needs this,
 * not only the account page, because every page can record progress.
 */
export const startSession = () => async (dispatch, getState, services) => {
  const { supabase, oidc } = services.identity.config;
  dispatch(readProfiles({ providers: { supabase: Boolean(supabase), oidc: Boolean(oidc) } }));
  dispatch(loadProfiles());
  dispatch(pullProgress());
  const link = supabase ? takeLink() : null;
  if (link) {
    await dispatch(followLink(link));
  } else if (supabase && readJSON(SESSION_KEYS.supabase)) {
    await (await getClient(services, dispatch)).restore();
  } else if (oidc) {
    await dispatch(startOidc());
  }
};

/** An email link opened in a tab already on this page changes only the hash. */
export const checkLink = () => async (dispatch, getState, services) => {
  const link = services.identity.config.supabase ? takeLink() : null;
  if (link) await dispatch(followLink(link));
};

const followLink = (link) => async (dispatch, getState, services) => {
  const result = await (await getClient(services, dispatch)).follow(link);
  if (!result.ok) dispatch(submitFormError("link", result));
  else dispatch(submitFormSuccess("link", result.type === "signup" ? "Email confirmed. You're signed in." : ""));
};

const startOidc = () => async (dispatch, getState, services) => {
  const query = new URLSearchParams(location.search);
  if (!query.has("code") && !readJSON(SESSION_KEYS.oidc)) return;
  const client = await getOidc(services, dispatch);
  try {
    if (query.has("code")) await client.exchange(query.get("code"), query.get("state"));
    else await client.restore();
  } catch (error) {
    dispatch(submitFormError("oidc", error));
  }
};

// ------------------------------------------------------------- the forms
/** Every refusal gets a reason on the page. A button that silently does nothing is worse than no button. */
const submit = (form, work) => async (dispatch, getState, services) => {
  dispatch(submitForm(form));
  try {
    const [text, detail] = (await work(await getClient(services, dispatch))) ?? [];
    dispatch(submitFormSuccess(form, text, detail));
  } catch (error) {
    dispatch(submitFormError(form, error));
  }
};

export const signIn = ({ email, password }) =>
  submit("signin", async (client) => {
    await client.signIn(email, password);
  });

export const signUp = ({ email, password }) =>
  submit("signup", async (client) => {
    const { pending } = await client.signUp(email, password);
    return pending ? ["", { email }] : [];
  });

export const sendMagicLink = ({ email }) =>
  submit("magic", async (client) => {
    await client.sendMagicLink(email);
    return [`Check ${email} for your sign-in link. Open it on this device; it works once.`];
  });

export const sendPasswordReset = ({ email }) =>
  submit("reset", async (client) => {
    await client.sendPasswordReset(email);
    return [`If ${email} has an account, a reset link is on its way.`];
  });

export const resendConfirmation = ({ email }) =>
  submit("resend", async (client) => {
    await client.resendConfirmation(email);
    return [`Sent again to ${email}.`, { email }];
  });

/** `form` is "recovery" after a reset link, "password" from the account page. */
export const changePassword = ({ form, password }) => async (dispatch, getState) => {
  await dispatch(
    submit(form, async (client) => {
      await client.updatePassword(password);
      return [form === "recovery" ? "Password saved." : "Password changed."];
    }),
  );
  if (getState().account.notice?.tone === "pass") dispatch(setIdentity(getIdentity(getState())));
};

export const signInWithOidc = () => async (dispatch, getState, services) => {
  await (await getOidc(services, dispatch)).signIn();
};

export const signOut = () => async (dispatch, getState, services) => {
  dispatch(clearNotice());
  const identity = getIdentity(getState());
  if (identity) {
    const client = await (identity.provider === "oidc" ? getOidc : getClient)(services, dispatch);
    client.signOut(); // and reports back that nobody is signed in
    return;
  }
  dispatch(saveProfiles({ activeId: null })); // the profile and its progress stay
};

/** Give the account what this browser recorded before anyone signed in. */
export const addGuestProgress = () => (dispatch, getState) => {
  const added = dispatch(mergeProgress(getState().progress.guest));
  dispatch(submitFormSuccess("guest", `Added ${plural(added, "item")} to your account's progress.`));
  // A merge is not pushed key by key: a pull sends all that the account lacks.
  dispatch(retrySync());
};

// ------------------------------------------------------- device profiles
/** Another tab may have changed them, so what is stored is read again first. */
const saveProfiles = (change) => (dispatch) => {
  const saved = toProfiles(readJSON(PROFILES_KEY));
  const next = { ...saved, ...(typeof change === "function" ? change(saved) : change) };
  writeJSON(PROFILES_KEY, next);
  dispatch(readProfiles(next));
  dispatch(changePerson());
};

export const signInOnDevice = (name) => (dispatch, getState) => {
  const id = profileId(name);
  if (getIdentity(getState())) {
    dispatch(submitFormError("transfer", new Error(`Sign out of your account first, then switch to ${name}.`)));
    return;
  }
  if (!id) {
    dispatch(submitFormError("device", new Error("A profile needs a name.")));
    return;
  }
  dispatch(clearNotice());
  dispatch(
    saveProfiles(({ profiles }) => ({
      profiles: { ...profiles, [id]: profiles[id] ?? { id, name: name.trim(), createdAt: new Date().toISOString() } },
      activeId: id,
    })),
  );
};

export const removeProfile = (id) => (dispatch) => {
  forget(`elegant.progress.v1:${id}`);
  dispatch(
    saveProfiles(({ profiles, activeId }) => {
      const { [id]: _removed, ...rest } = profiles;
      return { profiles: rest, activeId: activeId === id ? null : activeId };
    }),
  );
};

/** Everything needed to carry on in another browser: a profile and its progress. */
export const exportProfile = () => (dispatch, getState) => {
  const user = getUser(getState());
  if (!user) {
    dispatch(submitFormError("transfer", new Error("Sign in first — there is no profile to export.")));
    return;
  }
  const { kind, ...profile } = user;
  const payload = { version: 1, exportedAt: new Date().toISOString(), profile, progress: getEntries(getState()) };
  download(JSON.stringify(payload, null, 2), `elegant-profile-${profile.id}.json`);
  dispatch(submitFormSuccess("transfer", "Exported. Import that file in the other browser."));
};

export const importProfile = (text) => (dispatch) => {
  try {
    const { profile, progress } = parseExport(text);
    writeProgress(profile.id, progress);
    dispatch(
      saveProfiles(({ profiles }) => ({ profiles: { ...profiles, [profile.id]: profile }, activeId: profile.id })),
    );
    dispatch(submitFormSuccess("transfer", `Imported ${profile.name} — you are signed in as that profile.`));
  } catch (error) {
    dispatch(submitFormError("transfer", error));
  }
};
