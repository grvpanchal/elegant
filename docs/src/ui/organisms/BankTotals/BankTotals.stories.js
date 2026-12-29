import { part } from "#storybook/parts.js";

export default { title: "Organisms/BankTotals", render: () => part("bank-totals") };

export const Default = {};
export const Phone = { globals: { viewport: { value: "phone" } } };
