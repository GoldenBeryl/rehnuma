import type { ComponentType } from "react";
import { FeedSection } from "./FeedSection";
import { SearchSection } from "./SearchSection";
import { FeaturedSection } from "./FeaturedSection";
import { TeachersSection } from "./TeachersSection";

/**
 * Discover's sections, top to bottom. Later tickets fill these in, each with its
 * own component file: search, featured carousel, browse by level, verified
 * teachers, and the filterable question feed.
 */
export interface DiscoverSection {
  id: "search" | "featured" | "browse-levels" | "teachers" | "feed";
  Component: ComponentType;
}

/** Spec order, top to bottom. Discover renders sections in this order whatever order entries are listed in. */
export const discoverSectionOrder: readonly DiscoverSection["id"][] = ["search", "featured", "browse-levels", "teachers", "feed"];

export const discoverSections: DiscoverSection[] = [
  { id: "feed", Component: FeedSection },
  { id: "search", Component: SearchSection },
  { id: "featured", Component: FeaturedSection },
  { id: "teachers", Component: TeachersSection },
];
