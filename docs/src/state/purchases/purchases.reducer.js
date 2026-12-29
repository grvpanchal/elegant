import initialPurchasesState from "elegant/state/purchases/purchases.initial.js";
import { KEEP_RECEIPT, READ_RECEIPTS } from "elegant/state/purchases/purchases.type.js";

export default function purchases(state = initialPurchasesState, action) {
  switch (action.type) {
    case READ_RECEIPTS:
      return { ...state, ...action.payload };
    case KEEP_RECEIPT:
      return { receipts: [...state.receipts, action.payload], latest: action.payload };
    default:
      return state;
  }
}
