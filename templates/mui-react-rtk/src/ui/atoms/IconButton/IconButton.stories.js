import IconButton from "./IconButton.component";

export default {
  title: "Atoms/IconButton",
  component: IconButton,
  // Storybook offers a colour picker for a prop with this name, and Material UI wants a name.
  argTypes: { color: { type: "string", control: "select", options: ["inherit", "default", "primary", "secondary", "error"] } },
};

export const Default = { args: { alt: "remove", iconName: "trash-2" } };
