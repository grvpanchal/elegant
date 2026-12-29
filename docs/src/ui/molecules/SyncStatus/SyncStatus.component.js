/** One line on who a learner is and where their progress is saved. */
import { html } from "lit-html";
import { RenderedElement } from "elegant/utils/rendered.js";

export default class SyncStatus extends RenderedElement {
  static props = {
    user: "data", // { name, email, kind } or null
    sync: "data", // { status, synced, tone, pill, text }
    receipt: "data",
    accountUrl: "string",
    pricingUrl: "string", // absent while the site has no pricing page
  };

  template() {
    const { sync } = this;
    return html`<app-pill tone=${sync.synced ? "pass" : sync.tone}>${sync.pill}</app-pill> ${this.where()} ${this.plan()}`;
  }

  where() {
    const { user, sync } = this;
    if (user?.kind === "account") return html`Signed in as ${user.email || user.name}. ${sync.text}`;
    if (sync.status === "off") return sync.text;
    const link = (text) => html`<a href=${this.accountUrl}>${text}</a>`;
    return user
      ? html`Device profile ${user.name}: progress is saved in this browser only.
        ${link("Sign in with an email account")} to carry it to other browsers.`
      : html`Progress is saved in this browser only. ${link("Sign in")} to sync it to your account.`;
  }

  plan() {
    if (!this.pricingUrl) return html`<span class="dash-plan">Everything here is free.</span>`;
    const { receipt } = this;
    return html`<span class="dash-plan"
      >${receipt ? `Pro (sandbox receipt ${receipt.orderId}, not yet verified). ` : "Free plan — everything here is free. "}<a
        href=${this.pricingUrl}
        >${receipt ? "Receipt" : "Pricing"}</a
      ></span
    >`;
  }
}
