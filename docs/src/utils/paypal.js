/**
 * PayPal's own script, loaded only once somebody chooses a paid tier, so the
 * page costs nothing for the people who stay on Free. It is never vendored:
 * PayPal requires it to come from PayPal.
 */
let loading;

export function loadPaypal({ sdk, clientId, currency }) {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `${sdk}?${new URLSearchParams({ "client-id": clientId, currency, intent: "capture", components: "buttons" })}`;
    script.onload = () =>
      globalThis.paypal?.Buttons ? resolve(globalThis.paypal) : reject(new Error("PayPal loaded without its buttons."));
    script.onerror = () =>
      reject(new Error("Could not load PayPal. Check your connection or an ad blocker, then try again."));
    document.head.append(script);
  }).catch((error) => {
    loading = undefined;
    throw error;
  });
  return loading;
}
