import type { ComponentType } from "react";

/**
 * Discover's sections, top to bottom. Later tickets fill these in, each with its
 * own component file: search, featured carousel, browse by level, verified
 * teachers, and the filterable question feed.
 */
export interface DiscoverSection {
  id: "search" | "featured" | "browse-levels" | "teachers" | "feed";
  Component: ComponentType;
}

export const discoverSections: DiscoverSection[] = [];
