/** Words the interface builds from numbers and dates. */
export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export const percent = (done, total) => (total ? Math.round((done / total) * 100) : 0);

export function ago(date, now = Date.now()) {
  const minutes = Math.round((now - date.getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${plural(minutes, "minute")} ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${plural(hours, "hour")} ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${plural(days, "day")} ago`;
  return date.toLocaleDateString();
}
