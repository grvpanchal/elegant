/**
 * Email links come back as `#access_token=…&type=…`, or `#error=…` when a link
 * has expired. takeLink() returns what arrived and wipes it from the address
 * bar, and so from history and any screenshot, before anything can log it.
 */
const ERROR_PARAMS = ["error", "error_code", "error_description"];

export function takeLink() {
  const hash = new URLSearchParams(location.hash.slice(1));
  const query = new URLSearchParams(location.search);
  const token = hash.get("access_token");
  const failed = hash.get("error") || hash.get("error_code") || query.get("error_code");
  if (!token && !failed) return null;

  const from = query.get("error_code") ? query : hash;
  const link = {
    token,
    refreshToken: hash.get("refresh_token"),
    type: hash.get("type") || "magiclink",
    code: token ? null : from.get("error_code") || from.get("error"),
    description: (from.get("error_description") ?? "").replace(/\+/g, " "),
  };

  if (query.get("error_code")) ERROR_PARAMS.forEach((name) => query.delete(name));
  const rest = query.toString();
  history.replaceState(null, document.title, location.pathname + (rest ? `?${rest}` : ""));
  return link;
}
