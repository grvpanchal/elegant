import assert from "node:assert/strict";
import { beforeEach, it } from "node:test";
import { openTab } from "test-kit";
import { importProfile, removeProfile, signInOnDevice, signOut, startSession } from "elegant/state/account/account.operations.js";
import { getNotice, getProfiles, getUser } from "elegant/state/account/account.selectors.js";
import { setDone } from "elegant/state/progress/progress.operations.js";
import { isDone } from "elegant/state/progress/progress.selectors.js";
import { createAppStore } from "elegant/state/store.js";
import { createIdentity } from "elegant/utils/identity/index.js";

let store;
const state = () => store.getState();

beforeEach(async () => {
  openTab();
  store = createAppStore({ identity: createIdentity({ supabase: null, oidc: null }) });
  await store.dispatch(startSession());
});

it("keeps each device profile's progress apart from the others and from a guest's", () => {
  store.dispatch(setDone("closures", true));
  store.dispatch(signInOnDevice("Ada Lovelace"));
  assert.equal(getUser(state()).id, "ada-lovelace");
  assert.equal(isDone(state(), "closures"), false);
  store.dispatch(setDone("promises", true));
  store.dispatch(signInOnDevice("Grace"));
  assert.equal(isDone(state(), "promises"), false);
  store.dispatch(signInOnDevice("ada lovelace"));
  assert.equal(isDone(state(), "promises"), true);
  store.dispatch(signOut());
  assert.equal(isDone(state(), "closures"), true);
});

it("calls a typed name a device profile, never an account", () => {
  store.dispatch(signInOnDevice("Ada"));
  assert.equal(getUser(state()).kind, "device");
});

it("refuses a profile with no name", () => {
  store.dispatch(signInOnDevice("  "));
  assert.equal(getNotice(state()).text, "A profile needs a name.");
  assert.equal(getUser(state()), null);
});

it("deletes a profile with its progress", () => {
  store.dispatch(signInOnDevice("Ada"));
  store.dispatch(setDone("closures", true));
  store.dispatch(removeProfile("ada"));
  assert.deepEqual(getProfiles(state()), []);
  assert.equal(localStorage.getItem("elegant.progress.v1:ada"), null);
});

it("imports a profile another browser exported, and nothing else", () => {
  store.dispatch(importProfile("{}"));
  assert.equal(getNotice(state()).tone, "fail");
  const profile = { id: "ada", name: "Ada" };
  store.dispatch(importProfile(JSON.stringify({ version: 1, profile, progress: { closures: true } })));
  assert.equal(getUser(state()).name, "Ada");
  assert.equal(isDone(state(), "closures"), true);
});
