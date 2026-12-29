/**
 * Receipts of sandbox orders, kept in this browser under whoever is signed in.
 *
 * Nothing here decides that someone has paid. A browser cannot verify a payment
 * to itself, and this site has no server and no PayPal secret, and must never
 * get one. Captures are verified server-side by the CFO office, and nothing on
 * the site is locked behind them.
 */
import { getNamespace } from "elegant/state/account/account.selectors.js";
import { keepReceipt, readReceipts } from "elegant/state/purchases/purchases.actions.js";
import { getReceipts } from "elegant/state/purchases/purchases.selectors.js";
import { readJSON, writeJSON } from "elegant/utils/storage.js";

const keyFor = (namespace) => `elegant.purchases.v1${namespace ? `:${namespace}` : ""}`;

export const loadReceipts = () => (dispatch, getState) => {
  const saved = readJSON(keyFor(getNamespace(getState())), []);
  dispatch(readReceipts(Array.isArray(saved) ? saved : []));
};

export const saveReceipt = (receipt) => (dispatch, getState) => {
  dispatch(keepReceipt(receipt));
  writeJSON(keyFor(getNamespace(getState())), getReceipts(getState()));
};
