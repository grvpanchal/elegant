/**
 * Profiles typed into this browser: use one, switch, delete, and carry one to
 * another browser as a file. They are not accounts, and the page says so.
 * Reports `use` with a name, `stop`, `remove` with an id, `export`, and `import`
 * with the text of a file.
 */
import { html, render } from "lit-html";
import { AppElement } from "elegant/utils/element.js";

export default class DeviceProfiles extends AppElement {
  static props = {
    profiles: "data", // [{ id, name }]
    user: "data", // whoever is here: { id, name, kind } or null
    notice: "data", // { form: "device" | "transfer", tone, text } or null
  };

  setup() {
    this.form = this.$("form");
    this.listen(this.form, "submit", (event) => {
      event.preventDefault();
      this.emit("use", new FormData(this.form).get("name"));
    });
    this.listen(this.$("[data-stop]"), "click", () => this.emit("stop"));
    this.listen(this.$("[data-export]"), "click", () => this.emit("export"));
    this.listen(this.$("[type=file]"), "change", async ({ target }) => {
      const [file] = target.files;
      if (file) this.emit("import", await file.text());
      target.value = "";
    });
  }

  update() {
    const { user, notice } = this;
    // A verified account and a device profile at once would be two answers to
    // "who is this", so these wait until the account signs out.
    const isPaused = user?.kind === "account";
    const profile = isPaused ? null : user;
    this.$("[data-paused]").hidden = !isPaused;
    this.$(".account-panel").hidden = isPaused;
    this.$("[data-out]").hidden = Boolean(profile);
    this.$("[data-in]").hidden = !profile;
    this.$("[data-name]").textContent = profile?.name ?? "";
    if (profile) this.form.reset();

    this.say(this.$(".account-form__error"), notice?.form === "device" ? notice : null);
    const status = this.$(".account-transfer__status");
    this.say(status, notice?.form === "transfer" ? notice : null);
    status.classList.toggle("is-pass", notice?.tone === "pass");
    status.classList.toggle("is-fail", notice?.tone === "fail");

    render(
      this.profiles.length
        ? this.profiles.map((each) => this.row(each, each.id === user?.id))
        : html`<li class="account-list__empty">No device profiles yet — name one above to make one.</li>`,
      this.$(".account-list"),
    );
  }

  say(node, notice) {
    node.textContent = notice?.text ?? "";
    node.hidden = !notice?.text;
  }

  row({ id, name }, isCurrent) {
    return html`<li class="account-list__item ${isCurrent ? "is-current" : ""}">
      <span class="account-list__name">${name}${isCurrent ? " (signed in)" : ""}</span>
      <button type="button" class="account-list__use" @click=${() => this.emit("use", name)}>
        Switch to<span class="sr-only"> ${name}</span>
      </button>
      <button type="button" class="account-list__remove" @click=${() => this.askToRemove(id, name)}>
        Delete<span class="sr-only"> ${name}</span>
      </button>
    </li>`;
  }

  askToRemove(id, name) {
    if (confirm(`Delete ${name} and its progress from this browser?`)) this.emit("remove", id);
  }
}
