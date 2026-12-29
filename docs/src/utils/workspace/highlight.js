/**
 * Colours for the workspace editor: a tiny tokeniser for the JavaScript a
 * starter and a solution actually use. It is not a grammar. It only has to make
 * forty lines readable.
 */
const KEYWORDS = new Set(
  ("const let var function return if else for while of in new typeof class export default import from async await " +
    "try catch throw switch case break continue this null undefined true false").split(" "),
);
const TOKENS =
  /(?<comment>\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|(?<string>"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(?<number>\d+(?:\.\d+)?)\b|(?<word>[A-Za-z_$][\w$]*)/g;

/** The source as [{ kind, text }], in order; kind is null for plain text. */
export function tokenize(code) {
  const out = [];
  let last = 0;
  for (const match of code.matchAll(TOKENS)) {
    if (match.index > last) out.push({ kind: null, text: code.slice(last, match.index) });
    const { comment, string, number, word } = match.groups;
    const kind = comment ? "comment" : string ? "string" : number ? "number" : KEYWORDS.has(word) ? "keyword" : null;
    out.push({ kind, text: match[0] });
    last = match.index + match[0].length;
  }
  if (last < code.length) out.push({ kind: null, text: code.slice(last) });
  return out;
}
