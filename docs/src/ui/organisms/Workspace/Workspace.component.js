/**
 * An editor for one coding question, and the results of its own tests.
 *
 * The editor is a textarea, so selection, undo and a screen reader all work as
 * they should. Behind it a <pre> paints the same text in colour. A handle
 * resizes it by pointer or by arrow keys, and Ctrl/Cmd+Enter runs the tests: the
 * chord every editor a candidate has used runs on.
 *
 * It runs nothing itself. It reports `edit` with the code, `run` and `restart`.
 */
import { html, nothing, render } from "lit-html";
import { AppElement } from "elegant/utils/element.js";
import { tokenize } from "elegant/utils/workspace/highlight.js";

const SMALLEST = 80;
const KEY_STEP = 24;

export default class Workspace extends AppElement {
  static props = {
    slug: "string",
    status: "string", // loading | ready | running | done | failed
    code: "data",
    results: "data", // [{ name, pass, message? }]
    log: "data", // what the learner's code printed
    error: "string",
  };

  setup() {
    this.editor = this.$("textarea");
    this.painted = this.$(".playground__highlight");
    this.run = this.$("[data-run]");
    this.listen(this.run, "click", () => this.emit("run"));
    this.listen(this.$("[data-restart]"), "click", () => this.emit("restart"));
    this.listen(this.editor, "input", () => this.emit("edit", this.editor.value));
    this.listen(this.editor, "scroll", () => this.follow());
    this.listen(this.editor, "keydown", (event) => {
      if (!(event.ctrlKey || event.metaKey) || event.key !== "Enter") return;
      event.preventDefault();
      this.emit("run");
    });
    this.handle = this.$(".playground__resize");
    this.handle.setAttribute("aria-valuemin", SMALLEST);
    this.setupHandle(this.handle);
    this.sayHeight();
  }

  /** A handle that moves has to say where it is. */
  sayHeight() {
    this.handle.setAttribute("aria-valuenow", this.editor.offsetHeight);
  }

  setupHandle(handle) {
    let from = 0;
    this.listen(handle, "pointerdown", (event) => {
      from = this.editor.offsetHeight - event.clientY;
      handle.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
    this.listen(handle, "pointermove", (event) => {
      if (handle.hasPointerCapture(event.pointerId)) this.resize(from + event.clientY);
    });
    this.listen(handle, "keydown", (event) => {
      const step = { ArrowDown: KEY_STEP, ArrowUp: -KEY_STEP }[event.key];
      if (!step) return;
      event.preventDefault();
      this.resize(this.editor.offsetHeight + step);
    });
  }

  resize(height) {
    this.editor.style.height = `${Math.max(SMALLEST, height)}px`;
    this.sayHeight();
  }

  /** The painted text sits behind the real one, wherever that has scrolled to. */
  follow() {
    this.painted.scrollTop = this.editor.scrollTop;
    this.painted.scrollLeft = this.editor.scrollLeft;
  }

  update() {
    const { code, log = [], status } = this;
    const isReady = code != null;
    this.editor.disabled = !isReady;
    this.run.disabled = !isReady || status === "running";
    this.run.setAttribute("aria-busy", String(status === "running"));
    if (isReady) {
      if (this.editor.value !== code) this.editor.value = code;
      const parts = tokenize(code).map(({ kind, text }) => (kind ? html`<span class="tok-${kind}">${text}</span>` : text));
      render([parts, "\n"], this.painted);
      this.follow();
    }
    this.$(".playground__console").hidden = !log.length;
    render(
      log.map((line) => html`<div class="playground__console-line">${line}</div>`),
      this.$(".playground__console-body"),
    );
    render(this.outcome(), this.$(".playground__output"));
  }

  outcome() {
    const { status, results = [], error } = this;
    if (status === "running") return "Running…";
    if (status === "failed") {
      return html`<p class="playground__summary is-fail">Could not run the tests</p>
        <pre class="playground__error">${error}</pre>`;
    }
    if (status !== "done") return nothing;
    const passed = results.filter(({ pass }) => pass).length;
    return html`<p class="playground__summary ${passed === results.length ? "is-pass" : "is-fail"}">
        ${passed} of ${results.length} ${results.length === 1 ? "test" : "tests"} passing
      </p>
      <ul class="playground__results">
        ${results.map(
          ({ name, pass, message }) => html`<li class="playground__result ${pass ? "is-pass" : "is-fail"}">
            <span class="playground__mark">${pass ? "✓" : "✗"}</span>
            <span class="playground__name">${name}</span>
            ${!pass && message ? html`<span class="playground__message">${message}</span>` : nothing}
          </li>`,
        )}
      </ul>`;
  }
}
