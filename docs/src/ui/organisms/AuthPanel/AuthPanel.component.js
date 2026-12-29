/**
 * The account card: sign in, sign up, a sign-in link, a password reset, and what
 * a signed-in learner sees. A page writes the forms it wants; this shows one
 * [data-view] at a time and keeps the page's heading in step with it.
 *
 * It checks nothing itself. It reports `submitted` with { form, email, password }
 * and is told the answer through `notice` and `user`.
 */
import { AppElement } from "elegant/utils/element.js";
import { plural } from "elegant/utils/text.js";

export default class AuthPanel extends AppElement {
  static props = {
    available: "boolean", // this deployment has accounts
    oidc: "boolean", // it has a hosted issuer as well
    user: "data", // { name, email } or null
    recovering: "boolean", // came by a reset link, and has not set a password yet
    pending: "string", // the form that is waiting for an answer
    notice: "data", // { form, tone, text, code?, email? } or null
    sync: "data", // { status, tone, text }
    guestItems: "number", // done here before signing in, and not in the account
  };

  setup() {
    this.views = this.$$("[data-view]");
    this.view ??= this.views[0]?.dataset.view;
    this.listen(this, "submit", (event) => {
      if (!event.target.dataset.form) return;
      event.preventDefault();
      this.submit(event.target);
    });
    this.listen(this, "click", ({ target }) => {
      const button = target.closest("button");
      if (button?.dataset.goto) this.goTo(button.dataset.goto, button.form);
      if (button?.dataset.action) this.act(button.dataset.action);
    });
  }

  submit(form) {
    // The browser names an empty or malformed field in its own words.
    if (!form.reportValidity()) return;
    const { email, password, confirm } = Object.fromEntries(new FormData(form));
    if (confirm !== undefined && confirm !== password) {
      this.notice = { form: form.dataset.form, tone: "fail", text: "The two passwords do not match." };
      form.elements.confirm.focus();
      return;
    }
    this.email = email?.trim() || this.email;
    this.emit("submitted", { form: form.dataset.form, email: this.email, password });
  }

  act(action) {
    if (action === "signout") {
      this.view = this.views[0].dataset.view;
      this.wasSignedOutHere = true;
    }
    this.emit(action, { email: this.email });
  }

  /** Show another form, with the email typed so far, so nobody types it twice. */
  goTo(view, from) {
    this.view = view;
    this.emit("moved");
    this.update();
    const form = this.$(`[data-view="${view}"]`);
    const typed = from?.elements.email?.value;
    if (typed && form.elements?.email && !form.elements.email.value) form.elements.email.value = typed;
    form.querySelector("input, button")?.focus();
  }

  update() {
    const { user, notice, available } = this;
    if (notice !== this.lastNotice) this.answer(notice);
    this.lastNotice = notice;

    const recovery = this.$("[data-recovery]");
    const isRecovering = Boolean(user) && this.recovering && Boolean(recovery);
    const signedIn = this.$("[data-signed-in]");
    const current = this.views.find(({ dataset }) => dataset.view === this.view);
    const showing = !user ? current : isRecovering ? recovery : signedIn;

    this.$("[data-panel]").hidden = !available;
    this.$("[data-absent]").hidden = available;
    this.toggle("[data-oidc]", this.oidc && !user);
    this.$("[data-signed-out]").hidden = Boolean(user);
    signedIn.hidden = showing !== signedIn;
    if (recovery) recovery.hidden = !isRecovering;
    for (const view of this.views) view.hidden = view !== current;
    // "Don't have an account?" belongs to the page's main form only.
    this.$("[data-switch]").hidden = !available || Boolean(user) || !current.hasAttribute("data-switchable");
    this.$("[data-heading]").textContent = showing.dataset.title;
    const lede = this.$("[data-lede]");
    lede.textContent = showing.dataset.about ?? "";
    lede.hidden = !lede.textContent;

    this.$$("[data-email]").forEach((node) => {
      node.textContent = user?.email || user?.name || "";
    });
    this.showSync();
    this.showGuest();
    this.showNotice();
    this.$$("[data-form]").forEach((form) => this.busy(form.querySelector("[type=submit]"), form.dataset.form));
    this.$$("[data-action=resend]").forEach((button) => this.busy(button, "resend"));

    if (isRecovering && !this.wasRecovering) recovery.elements.password.focus();
    this.wasRecovering = isRecovering;
    if (!user && this.wasSignedOutHere) {
      this.wasSignedOutHere = false;
      current.querySelector("input")?.focus();
    }
  }

  toggle(selector, isShown) {
    const node = this.$(selector);
    if (node) node.hidden = !isShown;
  }

  busy(button, form) {
    button.disabled = this.pending === form;
    button.setAttribute("aria-busy", String(this.pending === form));
  }

  /** What a new answer changes, other than the words in it. */
  answer(notice) {
    if (!notice) return;
    if (notice.form === "link" && notice.tone === "fail") {
      this.view = notice.code === "otp_expired" ? "magic" : "signin";
      return;
    }
    if (notice.tone !== "pass") return;
    this.$(`form[data-form="${notice.form}"]`)?.reset();
    if (notice.form === "signup" && notice.email) {
      this.view = "sent";
      this.$("[data-sent-to]").textContent = notice.email;
    }
    if (notice.form === "recovery") this.$("[data-heading]").focus();
  }

  /** An answer goes in its own form's box while that form shows, or at the top. */
  showNotice() {
    const { notice } = this;
    const boxes = this.$$("[data-notice]");
    const own = boxes.find((box) => box.dataset.notice === notice?.form && !box.parentElement.closest("[hidden]"));
    const place = own ?? boxes[0];
    for (const box of boxes) {
      const isHere = box === place && Boolean(notice?.text) && !["device", "transfer", "guest"].includes(notice.form);
      box.hidden = !isHere;
      box.textContent = isHere ? notice.text : "";
      if (!isHere) continue;
      box.className = `note note--${notice.tone}`;
      box.setAttribute("role", notice.tone === "fail" ? "alert" : "status");
    }
    const canResend = notice?.code === "email_not_confirmed" || notice?.form === "resend";
    this.$$("[data-action=resend]").forEach((button) => {
      button.hidden = !canResend && this.view !== "sent";
    });
  }

  showSync() {
    const line = this.$(".account-signedin__sync");
    if (!line || !this.sync) return;
    line.textContent = this.sync.text;
    line.dataset.tone = this.sync.tone;
    this.toggle("[data-action=retry]", this.sync.status === "unavailable");
  }

  showGuest() {
    const box = this.$(".account-signedin__import");
    if (!box) return;
    const said = this.notice?.form === "guest" ? this.notice.text : "";
    box.hidden = !this.guestItems && !said;
    box.querySelector("p").textContent =
      said ||
      `Before you signed in, this browser recorded ${plural(this.guestItems, "completed item")} as a guest that your account does not have yet.`;
    box.querySelector("button").hidden = Boolean(said);
  }
}
