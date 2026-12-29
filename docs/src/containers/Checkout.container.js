import { getIdentity } from "elegant/state/account/account.selectors.js";
import { saveReceipt } from "elegant/state/purchases/purchases.operations.js";
import { getNewReceipt, getReceipts } from "elegant/state/purchases/purchases.selectors.js";
import Checkout from "elegant/ui/organisms/Checkout/Checkout.component.js";
import { connect } from "elegant/utils/connect.js";

export default connect(Checkout, {
  props: (state) => ({
    accountId: getIdentity(state)?.id ?? "",
    receipts: getReceipts(state),
    receipt: getNewReceipt(state),
  }),
  on: { paid: saveReceipt },
});
