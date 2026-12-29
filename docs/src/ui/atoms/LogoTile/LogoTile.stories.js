import { html, nothing } from "lit-html";
import { image } from "#storybook/parts.js";

const PIXELS = { tiny: 28, small: 32, large: 56, huge: 64 };

export default {
  title: "Atoms/LogoTile",
  component: "app-logo-tile",
  args: { logo: "atom", size: undefined, alt: "" },
  argTypes: {
    logo: { control: "select", options: ["atom", "component", "ssr", "store", "actions", "seo"] },
    size: { control: "select", options: ["tiny", "small", undefined, "large", "huge"] },
    alt: { description: "empty when the name is written beside it" },
  },
  render: ({ logo, size, alt }) => html`<app-logo-tile size=${size ?? nothing}
    ><img src=${image(`logos/${logo}.png`)} alt=${alt} width=${PIXELS[size] ?? 48} height=${PIXELS[size] ?? 48}
  /></app-logo-tile>`,
};

export const Default = {};
export const Tiny = { args: { size: "tiny" } };
export const Small = { args: { size: "small" } };
export const Large = { args: { size: "large", logo: "ssr" } };
export const Huge = { args: { size: "huge", logo: "store" } };
export const OnItsOwn = { args: { size: "large", logo: "component", alt: "Puzzle-piece icon for the UI layer" } };
