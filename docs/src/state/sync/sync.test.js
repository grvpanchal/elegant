import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { createProject, openTab, until, visit } from "test-kit";
import { addGuestProgress, signIn, signOut, startSession } from "elegant/state/account/account.operations.js";
import { getUser } from "elegant/state/account/account.selectors.js";
import { setDone } from "elegant/state/progress/progress.operations.js";
import { getEntries, getGuestExtras, isDone } from "elegant/state/progress/progress.selectors.js";
import { createAppStore } from "elegant/state/store.js";
import { retrySync } from "elegant/state/sync/sync.operations.js";
import { getSync } from "elegant/state/sync/sync.selectors.js";
import { createIdentity } from "elegant/utils/identity/index.js";

const ADA = { email: "ada@example.test", password: "correct horse" };
const MAY = "2026-05-01T10:00:00.000Z";

let project;

/** A page load: everything but what is stored starts again. */
async function load(address = "/practice/") {
  visit(address);
  const store = createAppStore({ identity: createIdentity({ supabase: project.config, oidc: null }) });
  await store.dispatch(startSession());
  return store;
}
const status = (store) => getSync(store.getState()).status;
const settled = (store) => until(() => ["synced", "unavailable", "signed-out"].includes(status(store)));
const requests = () => project.calls.filter(({ path }) => path.startsWith("/rest/")).length;

beforeEach(async () => {
  openTab();
  project = await createProject();
  globalThis.fetch = project.fetch;
});

describe("signed out", () => {
  it("keeps progress in this browser and asks the network for nothing", async () => {
    const store = await load();
    store.dispatch(setDone("closures", true, MAY));
    assert.equal(status(store), "signed-out");
    assert.equal(project.calls.length, 0);
    assert.equal(JSON.parse(localStorage.getItem("elegant.progress.v1")).closures, MAY);
  });
});

describe("signed in", () => {
  it("brings what the account has, and sends what it lacks, with their dates", async () => {
    project.rows = { "from-laptop": { done: true, updated_at: MAY } };
    const store = await load();
    await store.dispatch(signIn(ADA));
    await settled(store);
    assert.equal(getEntries(store.getState())["from-laptop"], MAY);

    store.dispatch(setDone("closures", true, MAY));
    await until(() => project.rows.closures);
    assert.deepEqual(project.rows.closures, { done: true, updated_at: MAY });
    await settled(store);
    assert.equal(getSync(store.getState()).synced, true);
  });

  it("is still signed in on the next page", async () => {
    await (await load()).dispatch(signIn(ADA));
    const next = await load("/dashboard/");
    assert.equal(getUser(next.getState()).kind, "account");
    await settled(next);
  });

  it("never waits: a tick counts before the account has heard of it", async () => {
    const store = await load();
    await store.dispatch(signIn(ADA));
    await settled(store);
    project.isOffline = true;
    store.dispatch(setDone("closures", true));
    assert.equal(isDone(store.getState(), "closures"), true);
    await until(() => status(store) === "unavailable");
    assert.match(getSync(store.getState()).text, /cannot be reached/);

    project.isOffline = false;
    await store.dispatch(retrySync());
    assert.ok(project.rows.closures, "the pull that works sends it");
  });

  it("offers what a guest did here, and adds it only when asked", async () => {
    const store = await load();
    store.dispatch(setDone("closures", true, MAY));
    await store.dispatch(signIn(ADA));
    await settled(store);
    assert.deepEqual(getGuestExtras(store.getState()), ["closures"]);
    assert.equal(project.rows.closures, undefined);

    store.dispatch(addGuestProgress());
    await until(() => project.rows.closures);
    assert.deepEqual(getGuestExtras(store.getState()), []);
  });

  it("goes back to the guest's own progress after signing out", async () => {
    const store = await load();
    store.dispatch(setDone("closures", true));
    await store.dispatch(signIn(ADA));
    await settled(store);
    assert.equal(isDone(store.getState(), "closures"), false);
    await store.dispatch(signOut());
    assert.equal(isDone(store.getState(), "closures"), true);
    assert.equal(status(store), "signed-out");
  });
});

describe("before the database table exists", () => {
  it("says so once, and does not ask again on every page", async () => {
    project.hasTable = false;
    const store = await load();
    await store.dispatch(signIn(ADA));
    await settled(store);
    assert.match(getSync(store.getState()).text, /not set up on the server yet/);
    const asked = requests();
    await settled(await load("/dashboard/"));
    assert.equal(requests(), asked);
  });
});
