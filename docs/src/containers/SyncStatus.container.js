import { getUser } from "elegant/state/account/account.selectors.js";
import { getLastReceipt } from "elegant/state/purchases/purchases.selectors.js";
import { getSync } from "elegant/state/sync/sync.selectors.js";
import SyncStatus from "elegant/ui/molecules/SyncStatus/SyncStatus.component.js";
import { connect } from "elegant/utils/connect.js";

export default connect(SyncStatus, {
  props: (state) => ({ user: getUser(state), sync: getSync(state), receipt: getLastReceipt(state) }),
});
