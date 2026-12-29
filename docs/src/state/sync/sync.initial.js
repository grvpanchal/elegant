/**
 * Where this browser's progress is.
 *
 *   off          this deployment has no accounts
 *   signed-out   it has, and nobody is signed in: this browser only
 *   syncing      a pull or a push is under way
 *   synced       the last round trip worked, at `at`
 *   unavailable  signed in, but the account's store cannot be used. `reason` is
 *                missing (the table is not there yet), denied, offline, auth or
 *                error
 */
export default {
  status: "off",
  reason: null,
  at: null,
};
