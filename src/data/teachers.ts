import type { LevelId } from "./levels";

/** A verified teacher (or advisor / TA) who answers in Rehnuma. Names are made up for the demo. */
export interface Teacher {
  id: string;
  name: string;
  /** Short role line shown under the name, e.g. "Operating Systems · 4B". */
  role: string;
  department: string;
  /** The level this person mostly answers at. */
  level: LevelId;
}

export const teachers: readonly Teacher[] = [
  { id: "sana-iqbal", name: "Dr. Sana Iqbal", role: "Student Advisor", department: "Student Affairs", level: "advisory" },
  { id: "faisal-mehmood", name: "Mr. Faisal Mehmood", role: "Academic Coordinator", department: "Computer Science", level: "advisory" },
  { id: "kamran-saeed", name: "Prof. Kamran Saeed", role: "Algorithms Panel Head", department: "Computer Science", level: "panel" },
  { id: "ayesha-farooq", name: "Dr. Ayesha Farooq", role: "Probability & Statistics Panel", department: "Sciences & Humanities", level: "panel" },
  { id: "hira-tariq", name: "Ms. Hira Tariq", role: "Operating Systems · 4B", department: "Computer Science", level: "class" },
  { id: "usman-raza", name: "Mr. Usman Raza", role: "Database Systems · 4B", department: "Computer Science", level: "class" },
  { id: "mahnoor-ali", name: "Ms. Mahnoor Ali", role: "Lab TA · CS-12", department: "Computer Science", level: "room" },
];

export const teacherById = (id: string): Teacher => {
  const teacher = teachers.find((t) => t.id === id);
  if (!teacher) throw new Error(`Unknown teacher: ${id}`);
  return teacher;
};
