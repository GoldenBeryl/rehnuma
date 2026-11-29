/**
 * The one search normaliser: lower-case, letters and digits only, so "CS - 12",
 * "cs12" and "CS-12" compare equal. Every search box uses it.
 */
export const normaliseQuery = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
