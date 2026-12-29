/**
 * Two ways to be someone here, and they are not the same thing. `identity` is a
 * credential a provider checked. `profiles` are names typed into this browser
 * and verified by nothing; `activeId` is the one in use.
 */
export default {
  identity: null, // { id, name, email, provider }
  recovering: false, // a reset link was followed, no new password yet
  providers: { supabase: false, oidc: false }, // what this deployment has
  profiles: {},
  activeId: null,
  pendingForm: null,
  notice: null, // { form, tone: "pass" | "fail", text, code?, email? }
};
