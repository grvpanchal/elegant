/**
 * <app-typewriter phrases='["Modular", "Scalable"]'>Modular</app-typewriter>
 *
 * Types each phrase in turn. The first one is in the page already, and stays
 * there for anyone who asked their system for less motion.
 */
import { AppElement } from "elegant/utils/element.js";

const KEY_MS = 100;
const READ_MS = 1000;
const PAUSE_MS = 500;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default class Typewriter extends AppElement {
  static props = { phrases: "json" };

  setup() {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) this.type(this.life);
  }

  async type(life) {
    for (let i = 0; !life.aborted; i = (i + 1) % this.phrases.length) {
      this.textContent = "\u00a0"; // holds the line's height
      await wait(PAUSE_MS);
      this.classList.remove("is-clearing");
      for (const letter of this.phrases[i]) {
        this.textContent += letter;
        await wait(KEY_MS);
      }
      await wait(READ_MS);
      this.classList.add("is-clearing");
      await wait(READ_MS);
    }
  }
}
