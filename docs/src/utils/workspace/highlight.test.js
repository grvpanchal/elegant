import assert from "node:assert/strict";
import { it } from "node:test";
import { tokenize } from "elegant/utils/workspace/highlight.js";

const kinds = (code) => tokenize(code).filter(({ kind }) => kind).map(({ kind, text }) => `${kind} ${text}`);

it("keeps every character, in order", () => {
  const code = 'export const a = `x ${1}`; // done\n/* two\n lines */ "un\\"quoted" 3.5 $el';
  assert.equal(tokenize(code).map(({ text }) => text).join(""), code);
});

it("does not colour words inside a comment", () => {
  assert.deepEqual(kinds("/** calls it for\n * each */ return 1"), ["comment /** calls it for\n * each */", "keyword return", "number 1"]);
  assert.deepEqual(kinds("/* never closed for"), ["comment /* never closed for"]);
});
