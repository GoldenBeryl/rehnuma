/**
 * The four levels (circles) a question can be asked at, each with its mascot.
 * Order here is the display order everywhere (Home circles, Discover chips, Ask picker).
 */
export type LevelId = "advisory" | "panel" | "class" | "room";

export type MascotName = "sage" | "spark" | "sprout" | "buddy";

export interface Level {
  id: LevelId;
  name: string;
  mascot: MascotName;
  /** One line describing who answers at this level. */
  blurb: string;
}

export const levels: readonly Level[] = [
  { id: "advisory", name: "Advisory", mascot: "sage", blurb: "Advisors on workload, wellbeing and planning" },
  { id: "panel", name: "Panel", mascot: "spark", blurb: "Course panels on syllabus and exams" },
  { id: "class", name: "Class", mascot: "sprout", blurb: "Your section's teachers and TAs" },
  { id: "room", name: "Room", mascot: "buddy", blurb: "Lab staff and classmates, about your rooms and labs" },
];

export const levelById = (id: LevelId): Level => {
  const level = levels.find((l) => l.id === id);
  if (!level) throw new Error(`Unknown level: ${id}`);
  return level;
};

export const mascotDisplayName: Record<MascotName, string> = {
  sage: "Sage",
  spark: "Spark",
  sprout: "Sprout",
  buddy: "Buddy",
};
