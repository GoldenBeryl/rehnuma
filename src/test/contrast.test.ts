import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { cwd } from "node:process";

/**
 * WCAG 2.2 contrast for every text-on-background pairing the app uses, read
 * straight from the colour tokens. Body text needs 4.5:1; --ink-faint is
 * reserved for large text and needs 3:1.
 */
const css = readFileSync(`${cwd()}/src/theme/tokens.css`, "utf8");
const token = (name: string): string => {
  const m = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`No hex token --${name}`);
  return m[1];
};

const channel = (c: number) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
};
export const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const backgrounds = ["bg", "surface", "surface-warm", "violet-wash", "group-today", "group-people", "group-campus", "tint-pink", "tint-blue", "tint-periwinkle"];

describe("colour contrast (WCAG AA)", () => {
  it.each(backgrounds)("ink and ink-muted text read on --%s", (bg) => {
    expect(contrast(token("ink"), token(bg))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token("ink-muted"), token(bg))).toBeGreaterThanOrEqual(4.5);
  });

  it.each(["violet", "violet-soft", "lime", "lime-deep"])("ink text reads on --%s (mood stage, selected states)", (bg) => {
    expect(contrast(token("ink"), token(bg))).toBeGreaterThanOrEqual(4.5);
  });

  it("white text on ink (dark buttons, the offline banner, the Featured reason pill)", () => {
    expect(contrast(token("surface"), token("ink"))).toBeGreaterThanOrEqual(4.5);
  });

  it.each(["bg", "surface", "violet-wash"])("ink-faint (large text and placeholders only) on --%s", (bg) => {
    expect(contrast(token("ink-faint"), token(bg))).toBeGreaterThanOrEqual(3);
  });
});
