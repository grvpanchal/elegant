/** The id of a device profile: its name as a slug. */
export const profileId = (name) =>
  String(name ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);

/** What is stored, or the empty shape when it is missing or damaged. */
export const toProfiles = (saved) => ({
  profiles: saved?.profiles && typeof saved.profiles === "object" ? saved.profiles : {},
  activeId: saved?.activeId ?? null,
});

/** An exported profile as { profile, progress }. Throws when it is not one. */
export function parseExport(text) {
  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
    // Reported below, in words a learner can use.
  }
  if (payload?.version !== 1 || !payload.profile?.id) throw new Error("That is not an Elegant profile export.");
  return { profile: payload.profile, progress: payload.progress ?? {} };
}
