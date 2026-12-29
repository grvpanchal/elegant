import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { createProject, openTab } from "test-kit";
import { SESSION_KEY, createSupabase } from "elegant/utils/identity/supabase.js";

let project;
let changes;
let client;

const open = () => {
  changes = [];
  client = createSupabase(project.config, (user, recovering) => changes.push({ name: user?.name ?? null, recovering }));
  return client;
};
const saved = () => JSON.parse(localStorage.getItem(SESSION_KEY));
const save = (session) => localStorage.setItem(SESSION_KEY, JSON.stringify(session));

beforeEach(async () => {
  openTab();
  project = await createProject();
  globalThis.fetch = project.fetch;
  open();
});

describe("signing in", () => {
  it("adopts a token the project really signed", async () => {
    await client.signIn("ada@example.test", "correct horse");
    assert.deepEqual(changes, [{ name: "ada@example.test", recovering: false }]);
    assert.equal(saved().id, "user-ada");
  });

  it("says a wrong password in words", async () => {
    await assert.rejects(client.signIn("ada@example.test", "wrong"), {
      code: "invalid_credentials",
      message: "That email and password do not match an account.",
    });
    assert.deepEqual(changes, []);
  });

  it("asks a new address to confirm before there is a session", async () => {
    assert.deepEqual(await client.signUp("new@example.test", "correct horse"), { pending: true });
    assert.deepEqual(changes, []);
  });

  it("sends the publishable key as apikey, and never as a bearer", async () => {
    await client.signIn("ada@example.test", "correct horse");
    for (const { headers } of project.calls) {
      assert.equal(headers.apikey, "sb_publishable_test");
      assert.doesNotMatch(headers.authorization ?? "", /sb_publishable/);
    }
  });
});

describe("a stored session is checked again on every load", () => {
  const forgeries = {
    "signed with another key": { forged: true },
    "with no algorithm": { header: { alg: "none" } },
    "with a symmetric algorithm": { header: { alg: "HS256" } },
    "naming a key the project never published": { header: { kid: "other" } },
    "from another issuer": { claims: { iss: "https://evil.test/auth/v1" } },
    "for another audience": { claims: { aud: "someone-else" } },
    "naming nobody": { claims: { sub: undefined } },
  };
  for (const [what, options] of Object.entries(forgeries)) {
    it(`refuses and forgets a token ${what}`, async () => {
      save({ access_token: await project.sign(options), refresh_token: null, id: "user-ada", name: "Ada" });
      await client.restore();
      assert.deepEqual(changes, []);
      assert.equal(saved(), null);
    });
  }

  it("refuses a real token whose claims were edited", async () => {
    const [header, , signature] = (await project.sign()).split(".");
    const claims = Buffer.from(JSON.stringify({ sub: "somebody-else", exp: 9e9 })).toString("base64url");
    save({ access_token: [header, claims, signature].join("."), id: "somebody-else" });
    await client.restore();
    assert.deepEqual(changes, []);
    assert.equal(saved(), null);
  });

  it("takes who it is from the token, not from what was stored beside it", async () => {
    save({ access_token: await project.sign(), id: "somebody-else", name: "ada@example.test" });
    await client.restore();
    assert.equal(saved().id, "user-ada");
  });

  it("swaps an expired token for a new one", async () => {
    const expired = await project.sign({ claims: { exp: 1 } });
    save({ access_token: expired, refresh_token: "refresh-0", id: "user-ada", name: "Ada" });
    await client.restore();
    assert.equal(changes.length, 1);
    assert.notEqual(saved().access_token, expired);
  });

  it("ends the sign-in when the refresh token is refused", async () => {
    save({ access_token: await project.sign({ claims: { exp: 1 } }), refresh_token: "gone", id: "user-ada" });
    await client.restore();
    assert.deepEqual(changes, []);
    assert.equal(saved(), null);
  });

  it("offline: signed out on this page, and still there for the next one", async () => {
    save({ access_token: await project.sign(), id: "user-ada", name: "Ada" });
    project.isOffline = true;
    await client.restore();
    assert.deepEqual(changes, []);
    assert.equal(saved().id, "user-ada");
  });
});

describe("email links", () => {
  it("signs in with the token of a good one", async () => {
    assert.deepEqual(await client.follow({ token: await project.sign(), type: "signup" }), { ok: true, type: "signup" });
    assert.equal(changes.length, 1);
  });

  it("refuses a forged one", async () => {
    const answer = await client.follow({ token: await project.sign({ forged: true }), type: "recovery" });
    assert.equal(answer.code, "signature");
    assert.deepEqual(changes, []);
  });

  it("asks for a new password after a reset link, even when already signed in", async () => {
    await client.signIn("ada@example.test", "correct horse");
    await client.follow({ token: await project.sign(), type: "recovery" });
    assert.equal(changes.at(-1).recovering, true);
    await client.updatePassword("a better one");
    assert.equal(project.password, "a better one");
  });

  it("says an expired one in words", async () => {
    const answer = await client.follow({ token: null, code: "otp_expired" });
    assert.match(answer.message, /expired or was already used/);
  });
});

it("signs out of this browser only", async () => {
  await client.signIn("ada@example.test", "correct horse");
  client.signOut();
  assert.equal(changes.at(-1).name, null);
  assert.equal(saved(), null);
  assert.equal(project.calls.at(-1).path, "/auth/v1/logout?scope=local");
});
