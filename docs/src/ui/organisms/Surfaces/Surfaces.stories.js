import { part } from "#storybook/parts.js";

export default { title: "Organisms/Surfaces", render: () => part("surfaces") };

export const Default = {};
export const Phone = { globals: { viewport: { value: "phone" } } };
