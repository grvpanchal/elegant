import { html, nothing } from "lit-html";

const free = { name: "Free", tagline: "The whole site.", price: "$0", billing: "forever", features: [{ text: "Every course and question" }, { text: "Every Agent Skill" }], cta: "Start practising" };
const pro = { name: "Pro", tagline: "Funds more of it.", price: "", billing: "per month", isPaid: true, features: [{ text: "Everything in Free" }, { text: "New courses first", isPlanned: true }], cta: "Choose Pro" };

const tier = ({ name, tagline, price, billing, isPaid, features, cta }) => html`<li class="tier tier--${isPaid ? "paid" : "free"}">
  <h2 class="tier__name">${name}</h2>
  <p class="tier__tagline">${tagline}</p>
  <p class="tier__price"><strong class=${price ? "" : "tier__tbd"}>${price || "Price to be set"}</strong> <span>${billing}</span></p>
  ${isPaid ? html`<p class="tier__sandbox">Sandbox test order: $9.00 USD</p>` : nothing}
  <ul class="tier__features">
    ${features.map(
      ({ text, isPlanned }) => html`<li class=${isPlanned ? "is-planned" : ""}>${text}${isPlanned ? html` <span class="tier__planned">planned</span>` : nothing}</li>`,
    )}
  </ul>
  <button type="button" class="button button--primary button--block">${cta}${isPaid ? html` <span class="tier__cta-note">(sandbox)</span>` : nothing}</button>
</li>`;

export default {
  title: "Organisms/PricingTiers",
  args: { tiers: [free, pro] },
  render: ({ tiers }) => html`<ul class="pricing-tiers">
    ${tiers.map(tier)}
  </ul>`,
};

export const PriceNotSet = {};
export const Priced = { args: { tiers: [free, { ...pro, price: "$9" }] } };
export const Phone = { globals: { viewport: { value: "phone" } } };
