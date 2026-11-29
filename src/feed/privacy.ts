import { student } from "../data";

/**
 * Things in an anonymous question that could give the asker away: a roll
 * number (22L-1234), a phone number, an email address, or their own name.
 * Each finding reads naturally in a sentence: "a roll number (22L-1234)".
 */
export function identifyingDetails(text: string): string[] {
  const found: string[] = [];
  const roll = text.match(/\b\d{2}[a-z]-?\d{4}\b/i);
  if (roll) found.push(`a roll number (${roll[0]})`);
  const phone = text.match(/(?:\+92|\b0)\s?3\d{2}[\s-]?\d{7}\b/);
  if (phone) found.push(`a phone number (${phone[0].trim()})`);
  const email = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
  if (email) found.push(`an email address (${email[0]})`);
  const name = new RegExp(`\\b${student.firstName}\\b`, "i").exec(text);
  if (name) found.push(`your name (${name[0]})`);
  return found;
}

/** "a and b", "a, b and c". */
export const listOf = (items: string[]): string =>
  items.length <= 1 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
