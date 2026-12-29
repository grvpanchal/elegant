export const getReceipts = (state) => state.purchases.receipts;
export const getNewReceipt = (state) => state.purchases.latest;
export const getLastReceipt = (state) => state.purchases.receipts.at(-1) ?? null;
