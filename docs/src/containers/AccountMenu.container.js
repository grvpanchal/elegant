import { signOut } from "elegant/state/account/account.operations.js";
import { getUser } from "elegant/state/account/account.selectors.js";
import AccountMenu from "elegant/ui/molecules/AccountMenu/AccountMenu.component.js";
import { connect } from "elegant/utils/connect.js";

export default connect(AccountMenu, {
  props: (state) => ({ user: getUser(state) }),
  on: { signout: signOut },
});
