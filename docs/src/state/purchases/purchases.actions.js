import { KEEP_RECEIPT, READ_RECEIPTS } from "elegant/state/purchases/purchases.type.js";

export const readReceipts = (receipts) => ({ type: READ_RECEIPTS, payload: { receipts, latest: null } });
export const keepReceipt = (receipt) => ({ type: KEEP_RECEIPT, payload: receipt });
