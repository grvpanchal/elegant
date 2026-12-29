import {
  addGuestProgress,
  changePassword,
  clearNotice,
  resendConfirmation,
  sendMagicLink,
  sendPasswordReset,
  signIn,
  signInWithOidc,
  signOut,
  signUp,
} from "elegant/state/account/account.operations.js";
import {
  getIdentity,
  getNotice,
  getPendingForm,
  getProviders,
  isRecovering,
} from "elegant/state/account/account.selectors.js";
import { getGuestExtras } from "elegant/state/progress/progress.selectors.js";
import { retrySync } from "elegant/state/sync/sync.operations.js";
import { getSync } from "elegant/state/sync/sync.selectors.js";
import AuthPanel from "elegant/ui/organisms/AuthPanel/AuthPanel.component.js";
import { connect } from "elegant/utils/connect.js";

const FORMS = {
  signin: signIn,
  signup: signUp,
  magic: sendMagicLink,
  reset: sendPasswordReset,
  recovery: changePassword,
  password: changePassword,
};

export default connect(AuthPanel, {
  props: (state) => {
    const user = getIdentity(state);
    return {
      available: getProviders(state).supabase,
      oidc: getProviders(state).oidc,
      user,
      recovering: isRecovering(state),
      pending: getPendingForm(state) ?? "",
      notice: getNotice(state),
      sync: getSync(state),
      guestItems: user ? getGuestExtras(state).length : 0,
    };
  },
  on: {
    submitted: (values) => FORMS[values.form](values),
    resend: resendConfirmation,
    moved: clearNotice,
    signout: signOut,
    retry: retrySync,
    guest: addGuestProgress,
    oidc: signInWithOidc,
  },
});
