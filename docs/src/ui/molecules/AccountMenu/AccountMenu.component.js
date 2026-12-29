/**
 * Who is signed in, in the header, and what kind of identity it is. "Account" is
 * a sign-in a provider verified; "Device profile" is a name typed into this
 * browser and verified by nothing. The menu says which, so the two are never
 * mistaken for each other. Reports `signout`.
 */
import { AppElement } from "elegant/utils/element.js";

const KIND = { account: "Account", device: "Device profile" };

export default class AccountMenu extends AppElement {
  static props = { user: "data" }; // { name, kind: "account" | "device" } or null

  setup() {
    this.toggle = this.$(".account-widget__me");
    this.menu = this.$(".account-widget__menu");
    this.listen(this.toggle, "click", () => this.open(this.menu.hidden));
    this.listen(this.$(".account-widget__signout"), "click", () => {
      this.open(false);
      this.emit("signout");
    });
    this.listen(this, "keydown", (event) => {
      if (event.key !== "Escape" || this.menu.hidden) return;
      this.open(false);
      this.toggle.focus();
    });
    this.listen(document, "click", (event) => {
      if (!this.contains(event.target)) this.open(false);
    });
  }

  open(isOpen) {
    this.menu.hidden = !isOpen;
    this.toggle.setAttribute("aria-expanded", String(isOpen));
  }

  update() {
    const { user } = this;
    const kind = KIND[user?.kind] ?? "";
    if (!user) this.open(false);
    this.$(".account-widget__in").hidden = !user;
    this.$(".account-widget__out").hidden = Boolean(user);
    this.$(".account-widget__label").textContent = user?.name ?? "";
    this.$(".account-widget__full").textContent = user?.name ?? "";
    this.$(".account-widget__avatar").textContent = user?.name.trim().charAt(0).toUpperCase() ?? "";
    this.$(".account-widget__kind").textContent = kind;
    this.toggle.title = user ? `Signed in as ${user.name} (${kind})` : "";
    this.dataset.signedIn = String(Boolean(user));
  }
}
