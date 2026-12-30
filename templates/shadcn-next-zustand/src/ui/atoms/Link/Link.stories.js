import Link from "./Link.component";

export default { title: "Atoms/Link", component: Link, args: { children: "Sample Link" } };

export const Default = {};

export const Active = { args: { isActive: true } };
