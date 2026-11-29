/**
 * Students type the way they talk: "lab kahan hai", "CS-12 kidhar hai",
 * "canteen kahan". `understandQuery` drops Roman Urdu filler words and maps a
 * few everyday words to the names used on campus, so every search box can
 * then match as usual. English queries pass through unchanged.
 */

/** Question and glue words that carry no search meaning on their own. Whole words only. */
const FILLER = new Set([
  "kahan", "kahaan", "kahn", "kaha", "kidhar", "kidr", "kithe",
  "hai", "hain", "he", "hy", "ha",
  "ka", "ki", "ke", "ko", "se", "mein", "mai", "me", "pe", "par",
  "kya", "kia", "kaise", "kese", "kaisay", "kab", "kon", "kaun", "konsa", "konsi",
  "wala", "wali", "walay", "wale",
  "batao", "bata", "bataen", "btao", "plz", "pls", "please", "yaar", "yar", "bhai",
  "mujhe", "mjhe", "mera", "meri", "mere", "hum", "humain",
  "jana", "jaana", "jaun", "jaon", "milega", "milegi", "milay",
]);

/** Everyday words → the words the campus and feed actually use. Keys are whole words. */
const MEANS: Record<string, string> = {
  kamra: "room",
  kamrah: "room",
  kamray: "room",
  kamre: "room",
  canteen: "cafe",
  cafeteria: "cafe",
  dhaba: "cafe",
  kitab: "library",
  kutubkhana: "library",
  imtihan: "exam",
  imtehan: "exam",
  chutti: "holiday",
  chuti: "holiday",
  kal: "tomorrow",
  aaj: "today",
  aj: "today",
  namaz: "masjid",
  mosque: "masjid",
  ustad: "teacher",
  ustaad: "teacher",
  daftar: "office",
};

/** Two-word phrases first, so "kutub khana" becomes "library" before "khana" is seen alone. */
const PHRASES: [RegExp, string][] = [
  [/\bkutub\s+khana\b/g, "library"],
  [/\bstudent\s+affair\b/g, "student affairs"],
];

export function understandQuery(raw: string): string {
  let text = raw.toLowerCase();
  for (const [pattern, replacement] of PHRASES) text = text.replace(pattern, replacement);
  const words = text.split(/\s+/).filter(Boolean);
  const kept = words
    .filter((w) => !FILLER.has(w.replace(/[^a-z]/g, "")) || /\d/.test(w))
    .map((w) => {
      const bare = w.replace(/[^a-z]/g, "");
      return MEANS[bare] ?? w;
    });
  // If everything was filler ("kahan hai?"), keep what was typed rather than search for nothing.
  return kept.length > 0 ? kept.join(" ") : raw;
}
