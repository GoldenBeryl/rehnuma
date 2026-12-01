import sanaWorkloadNote from "../voice/notes/sana-workload.m4a";
import type { LevelId } from "./levels";

/** A verified teacher's answer to a question. */
/** A teacher's spoken answer. Its transcript is the answer's `text`, always shown. */
export interface VoiceNote {
  /** Audio URL (a bundled file, or a blob: URL recorded this session). */
  src: string;
  seconds: number;
}

export interface Answer {
  teacherId: string;
  /** The written answer, or the (checked) transcript of the voice note. */
  text: string;
  voice?: VoiceNote;
  /** ISO date-time. */
  answeredAt: string;
}

/** A follow-up under a question, from a student or a teacher. */
export interface Reply {
  id: string;
  author: string;
  /** Set when a verified teacher replied (their id in `teachers`). */
  teacherId?: string;
  text: string;
  at: string;
}

/** What has happened to an unanswered question so far: a teacher saw it, and may be writing. */
export interface QuestionActivity {
  /** The teacher (id in `teachers`) who opened it. */
  seenBy: string;
  /** ISO date-time. */
  seenAt: string;
  /** True while that teacher has an answer in progress. */
  writing?: boolean;
}

export interface Question {
  id: string;
  level: LevelId;
  title: string;
  /** Extra detail under the title; may be empty (posted questions are a single line). */
  body: string;
  /** Display name of the asker, or the anonymous placeholder. */
  author: string;
  anonymous: boolean;
  /** Section the question came from, e.g. "4B"; used for "For you". Null for campus-wide questions. */
  section: string | null;
  /** Optional course or topic tag, e.g. "Operating Systems". */
  topic?: string;
  /** ISO date-time. */
  askedAt: string;
  answer: Answer | null;
  replies: Reply[];
  /** Set on unanswered questions a teacher has already opened. */
  activity?: QuestionActivity;
  /** The demo student asked this (also when they asked anonymously). */
  mine?: boolean;
  /** Asked while offline: saved on the phone, not sent yet. */
  pending?: boolean;
}

/**
 * Seed questions for the demo, around the start of March 2026 (spring term).
 * Teachers and situations are made up; rooms and blocks follow FAST Lahore names.
 */
export const seedQuestions: readonly Question[] = [
  // ----- Advisory (Sage) -----
  {
    id: "q-summer-compilers",
    level: "advisory",
    title: "Can I take Compiler Construction in the summer semester?",
    body: "I'm behind by one course after dropping last fall. Is CC usually offered over summer, and does it count towards my 6th semester load?",
    author: "Hamza Siddiqui",
    anonymous: false,
    section: null,
    topic: "Course planning",
    askedAt: "2026-02-26T10:15:00",
    answer: {
      teacherId: "faisal-mehmood",
      text: "Summer offerings depend on demand, and CC has run in two of the last three summers. Register your interest on Flex before the end of April. A summer course does count towards your degree, but not towards the minimum load of a regular semester, so plan your 6th semester with at least 12 credit hours.",
      answeredAt: "2026-02-27T14:30:00",
    },
    replies: [
      { id: "r1", author: "Zainab Asif", text: "I took it last summer, it was intense but doable with no other course.", at: "2026-02-27T18:02:00" },
    ],
  },
  {
    id: "q-workload-overwhelmed",
    level: "advisory",
    title: "Four assignments due in one week. How do I not fall apart?",
    body: "OS, DB and Algo all have deadlines before sessionals. I keep starting one and switching to another.",
    author: "Anonymous student",
    anonymous: true,
    section: "4B",
    topic: "Wellbeing",
    askedAt: "2026-02-28T21:40:00",
    answer: {
      teacherId: "sana-iqbal",
      text: "This is very common in week 6, you're not alone. List every task with its deadline, then pick only the next one and give it a 50-minute block. If two deadlines truly clash, email both teachers early; most will give a day if you ask before, not after. My office in A-Block is open Monday to Thursday, 11 to 1, no appointment needed.",
      answeredAt: "2026-03-01T09:10:00",
      voice: { src: sanaWorkloadNote, seconds: 21 },
    },
    replies: [
      { id: "r1", author: "Anonymous student", text: "Thank you, the 50-minute block idea helped today.", at: "2026-03-01T20:45:00" },
    ],
  },
  {
    id: "q-attendance-medical",
    level: "advisory",
    title: "Does a medical leave count against the 80% attendance rule?",
    body: "I was down with dengue for nine days and missed classes in three courses.",
    author: "Maryam Javed",
    anonymous: false,
    section: null,
    topic: "Attendance",
    askedAt: "2026-02-24T08:50:00",
    answer: {
      teacherId: "faisal-mehmood",
      text: "Submit the medical certificate to the Academic Office within two weeks of rejoining. Approved medical leave is marked separately and won't push you below the 80% threshold, but you still need to make up quizzes with each teacher.",
      answeredAt: "2026-02-24T15:20:00",
    },
    replies: [],
  },
  {
    id: "q-fyp-supervisor",
    level: "advisory",
    title: "When should I start looking for an FYP supervisor?",
    body: "",
    author: "Ali Raza",
    anonymous: false,
    section: null,
    topic: "Final Year Project",
    askedAt: "2026-03-01T16:05:00",
    answer: {
      teacherId: "sana-iqbal",
      text: "Start in your 6th semester. Shortlist two or three teachers whose research matches your idea, read one of their recent papers and go to their office hours with a one-page proposal. Most supervisors fill their slots before the FYP proposal deadline in the 7th semester.",
      answeredAt: "2026-03-01T18:30:00",
    },
    replies: [],
  },

  // ----- Panel (Spark) -----
  {
    id: "q-algo-sessional-syllabus",
    level: "panel",
    title: "Is dynamic programming part of the first Algorithms sessional?",
    body: "Our section covered DP last week but the course outline says sessional 1 ends at greedy algorithms.",
    author: "Abdullah Khan",
    anonymous: false,
    section: "4B",
    topic: "Design & Analysis of Algorithms",
    askedAt: "2026-02-27T11:30:00",
    answer: {
      teacherId: "kamran-saeed",
      text: "Sessional 1 is common across all sections and covers everything up to and including greedy algorithms. DP will be in sessional 2. Practise the activity-selection and Huffman questions from the shared problem set.",
      answeredAt: "2026-02-27T17:45:00",
    },
    replies: [
      { id: "r1", author: "Fatima Noor", text: "Will the paper have a proof question like last year?", at: "2026-02-27T19:10:00" },
      { id: "r2", author: "Prof. Kamran Saeed", teacherId: "kamran-saeed", text: "Yes, one short correctness proof.", at: "2026-02-28T08:30:00" },
    ],
  },
  {
    id: "q-stats-calculator",
    level: "panel",
    title: "Are programmable calculators allowed in the Probability midterm?",
    body: "",
    author: "Usama Tariq",
    anonymous: false,
    section: null,
    topic: "Probability & Statistics",
    askedAt: "2026-02-25T13:00:00",
    answer: {
      teacherId: "ayesha-farooq",
      text: "Only non-programmable scientific calculators (for example Casio fx-991). The distribution tables will be provided with the paper, so don't bring your own.",
      answeredAt: "2026-02-25T16:40:00",
    },
    replies: [],
  },
  {
    id: "q-panel-past-papers",
    level: "panel",
    title: "Will the panel share past sessional papers for Database Systems?",
    body: "Seniors have some photos but they're blurry and we don't know which year they're from.",
    author: "Anonymous student",
    anonymous: true,
    section: null,
    topic: "Database Systems",
    askedAt: "2026-03-01T19:20:00",
    answer: null,
    activity: { seenBy: "kamran-saeed", seenAt: "2026-03-02T07:15:00" },
    replies: [{ id: "r1", author: "Hassan Ahmed", text: "Upvoting this, would really help.", at: "2026-03-01T21:00:00" }],
  },
  {
    id: "q-stats-grading-curve",
    level: "panel",
    title: "Is Probability & Statistics graded on a curve this semester?",
    body: "",
    author: "Areeba Khalid",
    anonymous: false,
    section: null,
    topic: "Probability & Statistics",
    askedAt: "2026-02-20T10:00:00",
    answer: {
      teacherId: "ayesha-farooq",
      text: "Yes, relative grading across all sections, as in previous terms. Absolutes apply only below 40, which is an F regardless of the curve.",
      answeredAt: "2026-02-21T12:15:00",
    },
    replies: [],
  },

  // ----- Class (Sprout) -----
  {
    id: "q-os-lab-fork",
    level: "class",
    title: "Why does my fork() program print 'hello' eight times instead of four?",
    body: "I call fork() three times in a loop and expected four lines. Lab 3, question 2.",
    author: "Abdullah Khan",
    anonymous: false,
    section: "4B",
    topic: "Operating Systems",
    askedAt: "2026-03-01T22:10:00",
    answer: {
      teacherId: "hira-tariq",
      text: "Each fork() doubles the number of processes, and every child keeps running the rest of the loop. Three forks give 2³ = 8 processes, so 8 lines is correct. Draw the process tree for each loop iteration; we'll go over it at the start of Tuesday's class.",
      answeredAt: "2026-03-02T07:30:00",
    },
    replies: [{ id: "r1", author: "Saad Mirza", text: "The tree drawing trick made it click for me.", at: "2026-03-02T07:50:00" }],
  },
  {
    id: "q-db-er-assignment",
    level: "class",
    title: "Should the ER diagram in Assignment 2 include weak entities?",
    body: "The case study mentions 'dependents' of employees but doesn't say if they have their own ID.",
    author: "Fatima Noor",
    anonymous: false,
    section: "4B",
    topic: "Database Systems",
    askedAt: "2026-02-28T15:25:00",
    answer: {
      teacherId: "usman-raza",
      text: "Yes. Model Dependent as a weak entity identified by the employee plus the dependent's name. Show the identifying relationship with a double diamond.",
      answeredAt: "2026-02-28T19:00:00",
    },
    replies: [],
  },
  {
    id: "q-os-quiz-makeup",
    level: "class",
    title: "I missed Quiz 2 in OS for a family emergency. Is there a retake?",
    body: "",
    author: "Anonymous student",
    anonymous: true,
    section: "4B",
    topic: "Operating Systems",
    askedAt: "2026-02-26T09:00:00",
    answer: {
      teacherId: "hira-tariq",
      text: "We drop the lowest quiz at the end of the term, so a single missed quiz won't count. Please still email me so I can mark it as excused.",
      answeredAt: "2026-02-26T12:40:00",
    },
    replies: [],
  },
  {
    id: "q-db-project-groups",
    level: "class",
    title: "Can DB project groups have members from different sections?",
    body: "My usual group is split between 4B and 4C.",
    author: "Bilal Ahmad",
    anonymous: false,
    section: "4B",
    topic: "Database Systems",
    askedAt: "2026-03-01T12:00:00",
    answer: null,
    activity: { seenBy: "usman-raza", seenAt: "2026-03-02T07:40:00", writing: true },
    replies: [],
  },

  // ----- Room (Buddy) -----
  {
    id: "q-cs12-projector",
    level: "room",
    title: "Is the projector in CS-12 fixed yet?",
    body: "It kept flickering in Thursday's lab and we couldn't read the slides.",
    author: "Saad Mirza",
    anonymous: false,
    section: "4B",
    topic: "CS-12",
    askedAt: "2026-02-27T13:15:00",
    answer: {
      teacherId: "mahnoor-ali",
      text: "IT replaced the HDMI cable on Friday and it works now. If it flickers again, use the spare cable in the lab cupboard and tell me so I can log a ticket.",
      answeredAt: "2026-02-28T10:05:00",
    },
    replies: [],
  },
  {
    id: "q-c-block-printing",
    level: "room",
    title: "Where can I print near C-Block before an 8 am class?",
    body: "",
    author: "Areeba Khalid",
    anonymous: false,
    section: null,
    topic: "C-Block",
    askedAt: "2026-02-23T07:20:00",
    answer: {
      teacherId: "mahnoor-ali",
      text: "The Library print desk opens at 7:45. Before that, the photocopy shop by Gate 5 usually opens around 7:30.",
      answeredAt: "2026-02-23T08:10:00",
    },
    replies: [{ id: "r1", author: "Hamza Siddiqui", text: "Gate 5 shop also does spiral binding.", at: "2026-02-23T09:00:00" }],
  },
  {
    id: "q-lab-seat-swap",
    level: "room",
    title: "Can we swap lab machines in CS-12? Mine has no working mouse.",
    body: "",
    author: "Anonymous student",
    anonymous: true,
    section: "4B",
    topic: "CS-12",
    askedAt: "2026-02-28T10:40:00",
    answer: null,
    replies: [],
    activity: { seenBy: "mahnoor-ali", seenAt: "2026-03-01T13:05:00" },
    mine: true,
  },
  {
    id: "q-quiet-study-room",
    level: "room",
    title: "Is there a quiet room to study between classes in E-Block?",
    body: "The corridors are too loud and the Library is full by noon.",
    author: "Maryam Javed",
    anonymous: false,
    section: null,
    topic: "E-Block",
    askedAt: "2026-02-22T12:30:00",
    answer: null,
    replies: [],
  },
];
