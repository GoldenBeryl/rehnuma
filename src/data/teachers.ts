import type { LevelId } from "./levels";

/** Soft avatar backgrounds, one of the small label tints (text on them is ink). */
export type AvatarTint = "pink" | "blue" | "periwinkle" | "violet";

/** A verified teacher (or advisor / TA) who answers in Rehnuma. Names are made up for the demo. */
export interface Teacher {
  id: string;
  name: string;
  /** What students call them, used in friendly lines: "Dr. Sana will see your thanks". */
  shortName: string;
  /** Short role line shown under the name, e.g. "Operating Systems · 4B". */
  role: string;
  department: string;
  /** The level this person mostly answers at. */
  level: LevelId;
  tint: AvatarTint;
  /** When and where to find them. `roomId` is a campus room id, so it can open the map. */
  officeHours: { when: string; roomId: string };
  /** How quickly they usually answer, in their students' words. */
  replyTime: string;
  /** One line in their own voice. */
  note: string;
  /** The short line they end answers with. */
  signOff: string;
}

export const teachers: readonly Teacher[] = [
  {
    id: "sana-iqbal",
    name: "Dr. Sana Iqbal",
    shortName: "Dr. Sana",
    role: "Student Advisor",
    department: "Student Affairs",
    level: "advisory",
    tint: "pink",
    officeHours: { when: "Mon–Thu 11–1", roomId: "Student Affairs" },
    replyTime: "Usually replies within a day",
    note: "Nothing is too small to bring to me. I'd rather hear it early.",
    signOff: "Take it one step at a time. — Dr. Sana",
  },
  {
    id: "faisal-mehmood",
    name: "Mr. Faisal Mehmood",
    shortName: "Mr. Faisal",
    role: "Academic Coordinator",
    department: "Computer Science",
    level: "advisory",
    tint: "blue",
    officeHours: { when: "Tue & Thu 10–12", roomId: "CS Office" },
    replyTime: "Usually replies within two days",
    note: "Clashes, credit hours and course plans: I untangle them for a living.",
    signOff: "Happy to look at your plan with you. — Mr. Faisal",
  },
  {
    id: "kamran-saeed",
    name: "Prof. Kamran Saeed",
    shortName: "Prof. Kamran",
    role: "Algorithms Panel Head",
    department: "Computer Science",
    level: "panel",
    tint: "periwinkle",
    officeHours: { when: "Wed 3–5", roomId: "CS-10" },
    replyTime: "Usually replies within a day",
    note: "Bring the question you think is too basic. It usually isn't.",
    signOff: "Keep proving things. — Prof. Kamran",
  },
  {
    id: "ayesha-farooq",
    name: "Dr. Ayesha Farooq",
    shortName: "Dr. Ayesha",
    role: "Probability & Statistics Panel",
    department: "Sciences & Humanities",
    level: "panel",
    tint: "pink",
    officeHours: { when: "Mon 2–4", roomId: "A-104" },
    replyTime: "Usually replies the same day",
    note: "Statistics makes more sense over chai. Bring your questions and a cup.",
    signOff: "Good luck, you'll do well. — Dr. Ayesha",
  },
  {
    id: "hira-tariq",
    name: "Ms. Hira Tariq",
    shortName: "Ms. Hira",
    role: "Operating Systems · 4B",
    department: "Computer Science",
    level: "class",
    tint: "blue",
    officeHours: { when: "Tue 2–4", roomId: "CS-12" },
    replyTime: "Usually replies within a day",
    note: "I teach OS to 4B and never get tired of a good fork() puzzle.",
    signOff: "Hope this helps. Drop by on Tuesday if it's still fuzzy. — Ms. Hira",
  },
  {
    id: "usman-raza",
    name: "Mr. Usman Raza",
    shortName: "Mr. Usman",
    role: "Database Systems · 4B",
    department: "Computer Science",
    level: "class",
    tint: "periwinkle",
    officeHours: { when: "Thu 11–1", roomId: "CS-14" },
    replyTime: "Usually replies within a day",
    note: "ER diagrams, SQL and too many cups of tea.",
    signOff: "Ask again if anything's unclear. — Mr. Usman",
  },
  {
    id: "mahnoor-ali",
    name: "Ms. Mahnoor Ali",
    shortName: "Mahnoor",
    role: "Lab TA · CS-12",
    department: "Computer Science",
    level: "room",
    tint: "violet",
    officeHours: { when: "Mon–Fri 12–1", roomId: "CS-12" },
    replyTime: "Usually replies within a few hours",
    note: "I'm in the lab most afternoons. Wave if you're stuck.",
    signOff: "See you in the lab. — Mahnoor (TA)",
  },
];

export const teacherById = (id: string): Teacher => {
  const teacher = teachers.find((t) => t.id === id);
  if (!teacher) throw new Error(`Unknown teacher: ${id}`);
  return teacher;
};

/** Initials for an avatar, skipping titles: "Dr. Sana Iqbal" → "SI". */
export const initialsOf = (name: string): string =>
  name
    .split(/\s+/)
    .filter((w) => !/^(dr|mr|ms|mrs|prof)\.?$/i.test(w))
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
