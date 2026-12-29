import assert from "node:assert/strict";
import { it } from "node:test";
import { openTab, visit } from "test-kit";
import { takeLink } from "elegant/utils/identity/link.js";

openTab();

it("takes the token and wipes it from the address bar", () => {
  visit("/account/?ref=mail#access_token=abc&refresh_token=def&type=recovery");
  assert.deepEqual(takeLink(), { token: "abc", refreshToken: "def", type: "recovery", code: null, description: "" });
  assert.equal(location.hash, "");
  assert.equal(location.search, "?ref=mail");
});

it("takes the reason a link failed, from either half of the address", () => {
  visit("/account/#error=access_denied&error_code=otp_expired&error_description=Email+link+expired");
  assert.equal(takeLink().code, "otp_expired");
  visit("/account/?error=access_denied&error_code=otp_expired");
  assert.equal(takeLink().code, "otp_expired");
  assert.equal(location.search, "");
});

it("leaves an ordinary address alone", () => {
  visit("/ui/atom.html#key-insight");
  assert.equal(takeLink(), null);
  assert.equal(location.hash, "#key-insight");
});
