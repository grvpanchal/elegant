/**
 * The **A** in SCARFS. Three speeds and one curve for what answers a pointer or
 * opens, and a time for each thing that moves on its own. Point at a row to play
 * it. Nothing moves when the system asks for less motion.
 */
import { html } from "lit-html";
import { tokenTable } from "#storybook/tokens.js";

export default { title: "Foundation/Animations" };

export const Timings = {
  render: () => html`<style>
      @keyframes foundation-move {
        to {
          translate: 6rem;
        }
      }
      .foundation-move {
        width: 1rem;
        height: 1rem;
        background: var(--color-accent);
      }
      @media (prefers-reduced-motion: no-preference) {
        tr:hover .foundation-move {
          animation: foundation-move var(--time, 1s) var(--ease, linear) infinite alternate;
        }
      }
    </style>
    ${tokenTable(
      ["animate"],
      (name) => html`<div style="width: 7rem">
        <div class="foundation-move" style="${name === "--animate-ease" ? "--ease" : "--time"}: var(${name})"></div>
      </div>`,
    )}`,
};
