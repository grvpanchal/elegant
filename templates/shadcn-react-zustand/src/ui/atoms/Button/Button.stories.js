import Button from "./Button.component";

export default { title: "Atoms/Button", component: Button, args: { children: "Sample Button" } };

export const Default = {};

export const Outline = { args: { variant: "outline" } };

export const Clear = { args: { variant: "clear" } };

export const Loading = { args: { isLoading: true } };
