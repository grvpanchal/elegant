import { html } from "lit-html";
import PricingTiers from "elegant/ui/organisms/PricingTiers/PricingTiers.stories.js";

export default {
  title: "Templates/Pricing",
  render: () => html`<div class="pricing">
    <header class="pricing__head">
      <p class="pricing__badge">Sandbox</p>
      <h1>Pricing</h1>
      <p class="pricing__lede">Everything on this site is free, and stays free.</p>
      <div class="sandbox-note" role="note"><p><strong>This checkout is a PayPal sandbox.</strong> No real money moves.</p></div>
    </header>
    ${PricingTiers.render(PricingTiers.args)}
    <section class="pricing-faq" aria-labelledby="faq-title">
      <h2 id="faq-title">Questions</h2>
      <dl>
        <dt>Is anything locked behind a paid tier?</dt>
        <dd>No. Free is the whole site.</dd>
      </dl>
    </section>
  </div>`,
};

export const Default = {};
export const Phone = { globals: { viewport: { value: "phone" } } };
