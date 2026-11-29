/**
 * How students respond to a verified answer: a small fixed set of reactions,
 * plus "wondered the same" counts. Seed numbers are made up for the demo.
 */
export type ReactionId = "helped" | "learned" | "same" | "thanks";

export interface Reaction {
  id: ReactionId;
  emoji: string;
  label: string;
}

export const reactions: readonly Reaction[] = [
  { id: "helped", emoji: "🙏", label: "Helped" },
  { id: "learned", emoji: "💡", label: "Learned something" },
  { id: "same", emoji: "😅", label: "Same here" },
  { id: "thanks", emoji: "❤️", label: "Thanks" },
];

export type ReactionCounts = Partial<Record<ReactionId, number>>;

/** Other students' reactions on each answered seed question, by question id. */
export const seedReactions: Readonly<Record<string, ReactionCounts>> = {
  "q-summer-compilers": { helped: 8, learned: 5, same: 3, thanks: 4 },
  "q-workload-overwhelmed": { helped: 23, same: 17, thanks: 19, learned: 4 },
  "q-attendance-medical": { helped: 6, learned: 7, thanks: 3 },
  "q-fyp-supervisor": { helped: 12, learned: 10, thanks: 6, same: 2 },
  "q-algo-sessional-syllabus": { helped: 18, same: 5, thanks: 7, learned: 2 },
  "q-stats-calculator": { helped: 9, learned: 3, thanks: 2 },
  "q-stats-grading-curve": { helped: 7, learned: 6, same: 4, thanks: 3 },
  "q-os-lab-fork": { helped: 14, learned: 9, same: 6, thanks: 11 },
  "q-db-er-assignment": { helped: 10, learned: 8, same: 3, thanks: 5 },
  "q-os-quiz-makeup": { helped: 5, same: 4, thanks: 6 },
  "q-cs12-projector": { helped: 4, thanks: 3, same: 2 },
  "q-c-block-printing": { helped: 11, learned: 2, thanks: 4, same: 1 },
};

/** How many other students quietly wondered the same thing, by question id. */
export const seedWonderedSame: Readonly<Record<string, number>> = {
  "q-summer-compilers": 6,
  "q-workload-overwhelmed": 19,
  "q-attendance-medical": 4,
  "q-fyp-supervisor": 9,
  "q-algo-sessional-syllabus": 15,
  "q-stats-calculator": 7,
  "q-panel-past-papers": 12,
  "q-stats-grading-curve": 10,
  "q-os-lab-fork": 11,
  "q-db-er-assignment": 8,
  "q-os-quiz-makeup": 5,
  "q-db-project-groups": 9,
  "q-cs12-projector": 3,
  "q-c-block-printing": 6,
  "q-lab-seat-swap": 2,
  "q-quiet-study-room": 13,
};
