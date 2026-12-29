/** One question's workspace. The slice holds them by slug. */
export default {
  status: "loading", // loading | ready | running | done | failed
  starter: null,
  code: null, // what is in the editor, from this visit or a saved draft
  results: [], // [{ name, pass, message? }]
  log: [], // what the learner's code printed
  error: "",
};
