/**
 * The tiers, and a PayPal SANDBOX order for a paid one. It reports `paid` with a
 * receipt. It never decides that someone has paid: a browser cannot verify a
 * payment to itself, and nothing on the site is locked behind this. It refuses
 * to run unless the configured environment is "sandbox".
 */
import { html, render } from "lit-html";
import { AppElement } from "elegant/utils/element.js";
import { loadPaypal } from "elegant/utils/paypal.js";

const READY = "Pay with a PayPal sandbox test account. No real money moves.";

export default class Checkout extends AppElement {
  static props = {
    paypal: "json", // { sdk, env, clientId, currency }
    tiers: "json", // the paid ones: [{ slug, name, billing, amount }]
    accountId: "string", // a verified account's id. A device profile is a typed name, so it is not sent.
    receipts: "data",
    receipt: "data", // the one from this visit
  };

  setup() {
    this.panel = this.$(".checkout");
    this.status = this.$(".checkout__status");
    this.$$("[data-tier]").forEach((button) => {
      this.listen(button, "click", () => this.open(button));
    });
    this.listen(this.$("[data-cancel]"), "click", () => {
      this.panel.hidden = true;
      this.opener.focus();
    });
  }

  say(text, tone = "info") {
    this.status.textContent = text;
    this.status.dataset.tone = tone;
  }

  async open(button) {
    const { env, clientId, currency } = this.paypal;
    this.opener = button;
    this.tier = this.tiers.find(({ slug }) => slug === button.dataset.tier);
    this.$("[data-name]").textContent = this.tier.name;
    this.$("[data-billing]").textContent = `${this.tier.name} (${this.tier.billing})`;
    this.$("[data-amount]").textContent = `$${this.tier.amount} ${currency} (test money, not the price)`;
    this.panel.hidden = false;
    this.$(".receipt").hidden = true;
    this.$(".checkout__title").focus();
    if (env !== "sandbox") return this.say("Live checkout is not enabled on this site. Only the PayPal sandbox is.", "fail");
    if (!clientId) return this.say("Checkout is not configured on this deployment.", "fail");
    if (this.hasButtons) return this.say(READY);
    this.say("Loading PayPal…");
    try {
      const { Buttons } = await loadPaypal(this.paypal);
      await Buttons(this.options()).render(this.$(".checkout__buttons"));
      this.hasButtons = true;
      this.say(READY);
    } catch (error) {
      this.say(error.message, "fail");
    }
  }

  options() {
    return {
      style: { layout: "vertical", shape: "rect", label: "paypal" },
      createOrder: (_data, actions) => {
        this.say("Waiting for PayPal…");
        return actions.order.create(this.order());
      },
      onApprove: async (data, actions) => {
        this.say("Approved — capturing the payment…");
        this.emit("paid", this.toReceipt(await actions.order.capture(), data.orderID));
        this.panel.hidden = true;
      },
      onCancel: () => this.say("Checkout cancelled. Nothing was charged — the Free tier is still everything."),
      onError: (error) =>
        this.say(
          `PayPal could not complete the order${error?.message ? `: ${error.message}` : "."} Nothing was charged. Try again, or pick a different tier.`,
          "fail",
        ),
    };
  }

  order() {
    const { slug, name, billing, amount } = this.tier;
    return {
      intent: "CAPTURE",
      purchase_units: [
        {
          reference_id: slug,
          description: `Elegant ${name} (${billing}) — sandbox test order`,
          amount: { currency_code: this.paypal.currency, value: String(amount) },
          ...(this.accountId ? { custom_id: this.accountId.slice(0, 127) } : {}),
        },
      ],
      application_context: { shipping_preference: "NO_SHIPPING", brand_name: "Elegant", user_action: "PAY_NOW" },
    };
  }

  toReceipt(details, orderId) {
    const { slug, name, billing, amount } = this.tier;
    const capture = details.purchase_units?.[0]?.payments?.captures?.[0] ?? {};
    const payer = [details.payer?.name?.given_name, details.payer?.name?.surname].filter(Boolean).join(" ");
    return {
      orderId: details.id || orderId,
      status: details.status || capture.status || "COMPLETED",
      tier: slug,
      tierName: name,
      billing,
      amount: capture.amount?.value || String(amount),
      currency: capture.amount?.currency_code || this.paypal.currency,
      captureId: capture.id || null,
      payer: payer || "PayPal sandbox buyer",
      capturedAt: new Date().toISOString(),
      env: "sandbox",
      verified: false,
    };
  }

  update() {
    const { receipt, receipts = [] } = this;
    const box = this.$(".receipt");
    if (receipt && receipt !== this.shown) {
      const fields = {
        order: receipt.orderId,
        status: `${receipt.status} (sandbox, not yet verified by the CFO office)`,
        tier: `${receipt.tierName} — ${receipt.billing}`,
        amount: `${receipt.amount} ${receipt.currency}`,
        capture: receipt.captureId || "—",
        payer: receipt.payer,
        when: new Date(receipt.capturedAt).toLocaleString(),
      };
      for (const [name, text] of Object.entries(fields)) this.$(`[data-receipt="${name}"]`).textContent = text;
      box.hidden = false;
      this.$(".receipt__title").focus();
    }
    this.shown = receipt;
    this.$(".receipts").hidden = !receipts.length;
    render(
      receipts
        .toReversed()
        .map(
          ({ tierName, amount, currency, orderId, capturedAt, status }) => html`<li>
            ${tierName} · ${amount} ${currency} · <code>${orderId}</code> ·
            ${new Date(capturedAt).toLocaleDateString()} · ${status}, not yet verified
          </li>`,
        ),
      this.$(".receipts__list"),
    );
  }
}
