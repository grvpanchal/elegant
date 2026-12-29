/**
 * What a learner has done, as { "<key>": "<ISO time it was marked done>" }.
 *
 * Keys are question slugs (`action-creators`), concept docs from a plan
 * (`ui/atom`) and course lessons (`lesson:<course>/<lesson>`). An old export may
 * hold `true` instead of a time: it counts as done and simply has no date.
 *
 * `guest` is what this browser recorded with nobody signed in, so the account
 * page can offer it to a new sign-in.
 */
export default {
  entries: {},
  guest: {},
};
