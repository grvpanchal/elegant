const toTime = (at) => {
  const time = typeof at === "string" ? Date.parse(at) : NaN;
  return new Date(Number.isNaN(time) ? Date.now() : time).toISOString();
};

/** Mark one key done or not. `at` keeps the time the work was really done. */
export function withDone(entries, key, done, at) {
  const { [key]: _previous, ...rest } = entries;
  return done ? { ...rest, [key]: toTime(at) } : rest;
}

/**
 * Two sets of records as one, where done wins. Progress only moves forward, so
 * a union is right and neither side has to be newer. A key already done keeps
 * its own time.
 */
export function merged(entries, records) {
  const added = Object.entries(records ?? {}).filter(([key, at]) => key && at && !entries[key]);
  return {
    added: added.length,
    entries: { ...entries, ...Object.fromEntries(added.map(([key, at]) => [key, toTime(at)])) },
  };
}
