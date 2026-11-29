import { selectionForRoom } from "../campus/mapLink";
import type { Scene } from "./Director";

/** A built-in visual shown under a slide's bullets. */
export type SlideVisual = "colours" | "type" | "shape" | "motion" | "contrast";

/** A small table under the bullets: the first column is the row's heading. */
export interface SlideTable {
  columns: string[];
  rows: string[][];
}

/** The talk has two parts: a short live demo, then the design and its evaluation. */
export type SlidePart = "demo" | "design";

export interface Slide {
  id: string;
  part: SlidePart;
  /** Small label above the title, e.g. "Visual design". */
  section: string;
  title: string;
  /** Short points shown on the slide. */
  bullets: string[];
  /** Where the live app goes while this slide is up. */
  scene: Scene;
  visual?: SlideVisual;
  table?: SlideTable;
}

/**
 * The walkthrough in two parts. Part 1 is the introduction and a quick demo of
 * every screen. Part 2 follows the rubric: navigation, the three parts of visual
 * design, screen principles, interface elements, content, the four sets of
 * design rules, the heuristic evaluation, then accessibility.
 */
export const slides: readonly Slide[] = [
  // ---------- Part 1: introduction and demo (about 2 minutes) ----------
  {
    id: "intro",
    part: "demo",
    section: "Rehnuma · HCI project · Phase 4",
    title: "Calm student guidance for FAST Lahore",
    bullets: [
      "Rehnuma (رہنما) means guide: students ask, verified teachers answer",
      "For FAST Lahore students who hesitate to ask, and the teachers and TAs who answer them",
      "High-fidelity and working: every screen on the right is the real prototype",
      "Part 1: a two-minute demo of every screen · Part 2: design, principles and the heuristic evaluation",
    ],
    scene: { tab: "home" },
  },
  {
    id: "home",
    part: "demo",
    section: "Screens · Home",
    title: "Today first: mood, then your next class",
    bullets: [
      "Greeting by time of day: Subah, Salam, Shaam, Shab bakhair",
      "Four mascots act out the moods; each pick brings a quote and a next step",
      "Up next as tiles: day, time, course, room; a tile opens the room on the map",
      "Bell with a lime count; three Overwhelmed days bring a quiet advisor note",
    ],
    scene: { tab: "home" },
  },
  {
    id: "ask",
    part: "demo",
    section: "Screens · Ask",
    title: "Asking, made safe and easy",
    bullets: [
      "Pick who answers by mascot; the level's description shows underneath",
      "Not sure? 'Help me choose': Sage asks two questions and picks",
      "'Already asked?' as you type; peeking keeps your draft",
      "Anonymous, with a warning if the text could still identify you",
      "Post never greys out: pressed early, it says what's missing and goes there",
    ],
    scene: { tab: "home", ask: true },
  },
  {
    id: "answers",
    part: "demo",
    section: "Screens · Question and answer",
    title: "Teachers as people, waiting with company",
    bullets: [
      "Your question's tracker: Sent → Seen → Writing → Answered",
      "Answers show the teacher, a verified badge, office hours and their room",
      "Reactions 🙏 💡 😅 ❤️, Send thanks, '11 students in 4B wondered the same'",
      "One gentle nudge after a day; ⋯ to edit, take back or report",
    ],
    scene: { tab: "discover", question: "q-lab-seat-swap" },
  },
  {
    id: "discover",
    part: "demo",
    section: "Screens · Discover",
    title: "Find an answer before you ask",
    bullets: [
      "One search over questions, teachers and places",
      "Understands Roman Urdu: 'lab kahan hai', 'canteen kahan'",
      "Featured questions, Browse by level, Answered / Unanswered filters",
      "Recent searches; teacher cards with office hours",
    ],
    scene: { tab: "discover" },
  },
  {
    id: "campus",
    part: "demo",
    section: "Screens · Campus map",
    title: "Finding your way",
    bullets: [
      "A tilted 3D map of Blocks A–F, with floors and every room",
      "Search forgives case and spacing: 'cs12' finds CS-12",
      "Compass and 'you are here'",
      "Every room anywhere in the app is a button that opens it here",
    ],
    scene: { tab: "home", map: selectionForRoom("CS-12") },
  },
  {
    id: "notifications",
    part: "demo",
    section: "Screens · Notifications",
    title: "Everything that happened, in one place",
    bullets: [
      "Opened from the bell on Home; the count shows what's new",
      "New first, then Earlier: answers, Seen and Writing, replies, your next class",
      "Tapping one goes there and marks it read; Mark all as read",
      "Nothing new: 'You're all caught up'",
    ],
    scene: { tab: "home", notifications: true },
  },
  {
    id: "journey",
    part: "demo",
    section: "Screens · Journey and Profile",
    title: "A record, not a scoreboard",
    bullets: [
      "Journey: this week's moods, what you've shared, your questions",
      "No streaks or points: missing a day shouldn't feel like failing",
      "Profile: circles, Text size, Reduce motion, notification settings, help",
      "Delete all my questions, behind a confirm that defaults to keeping them",
    ],
    scene: { tab: "journey" },
  },
  {
    id: "teacher",
    part: "demo",
    section: "Screens · Teacher side",
    title: "The other half: teachers answering",
    bullets: [
      "Profile → Teacher side → 'Answer this question' as Ms. Mahnoor, Lab TA",
      "Opening marks the question Seen; typing marks it Writing",
      "Starter chips; a preview of the sign-off and office hours students will see",
      "Post → Posting… → the student's tracker completes and the bell lights up",
    ],
    scene: { tab: "profile", answer: { questionId: "q-lab-seat-swap", teacherId: "mahnoor-ali" } },
  },

  // ---------- Part 2: design and evaluation ----------
  {
    id: "navigation",
    part: "design",
    section: "Navigation",
    title: "Five tabs, four circles, every path one tap from Home",
    bullets: [
      "Flat bottom nav: Home · Ask · Discover · Journey · Profile",
      "Ask is a sheet over any tab, so asking never costs you your place",
      "Questions, the map, notifications and the teacher side open over a tab; Back returns",
      "Four circles decide who answers: Advisory, Panel, Class, Room, each with a mascot",
    ],
    table: {
      columns: ["From", "Path"],
      rows: [
        ["Home", "Up next tile → Campus map · Bell → Notifications → question or map · For you → question"],
        ["Ask", "Help me choose · Already asked? → question (draft kept) → Post → Posted toast → Undo"],
        ["Discover", "Search · Featured · Browse by level · Teachers → question → teacher's room → map"],
        ["Question", "⋯ → Edit · Take back · Report · Reactions · Send thanks · Nudge"],
        ["Profile", "Text size · Reduce motion · How Rehnuma works · Teacher side → Answer this question"],
      ],
    },
    scene: { tab: "home" },
  },
  {
    id: "type",
    part: "design",
    section: "Visual design · Typography",
    title: "Four typefaces, each with one job",
    bullets: [
      "Fraunces (soft serif): headings and times, warm rather than corporate",
      "Inter: everything you read or tap, clear at small sizes",
      "Noto Nastaliq Urdu: Urdu poetry in its own script, translation beneath",
      "Patrick Hand: only inside mascot speech bubbles",
      "Scale 12 · 13 · 15 · 17 · 22 · 28 · 34 in rem, so Large text scales everything",
    ],
    scene: { tab: "discover" },
    visual: "type",
  },
  {
    id: "colour",
    part: "design",
    section: "Visual design · Colour",
    title: "A small palette with strict jobs",
    bullets: [
      "Violet for big brand moments: the mood stage and question header",
      "Ink #1C1450 for all text, including on violet; never white on violet",
      "Lime means current or selected, and nothing else: tab, pick, Post, the class on now",
      "Lilac, pink and blue tint the Today, Your people and Campus groups",
      "Every colour is a token in one file; components never use raw values",
    ],
    scene: { tab: "home" },
    visual: "colours",
  },
  {
    id: "layout",
    part: "design",
    section: "Visual design · Layout",
    title: "One column, one grid, soft shapes",
    bullets: [
      "Single column with a 20 px gutter; spacing steps 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40",
      "Radius scale 12 / 18 / 28 / 36: pebbles, not boxes",
      "Panels are outlined, not shadowed, so they sit on the page",
      "Every touch target is at least 44 px; the bottom nav stays in thumb reach",
    ],
    scene: { tab: "home", scrollTo: '[data-group="campus"]' },
    visual: "shape",
  },
  {
    id: "principles",
    part: "design",
    section: "Screen design",
    title: "The five principles of screen layout",
    bullets: ["Applied on every screen; Home shows all five at once"],
    table: {
      columns: ["Principle", "In Rehnuma"],
      rows: [
        ["Grouping", "Home is three tinted groups (Today, Your people, Campus): Gestalt common region"],
        ["Ordering", "By urgency: greeting, then Up next, then answers; on a question, answer before replies"],
        ["Alignment", "One left edge per screen; Up next tiles on a three-column grid; tabular numbers for times"],
        ["Whitespace", "Spacing scale separates groups (20 px) more than items (8–12 px); no dividers needed"],
        ["Decoration", "Rare and purposeful: mascots for levels, a faint + × pattern on violet, one doodle arrow"],
      ],
    },
    scene: { tab: "home" },
  },
  {
    id: "interaction",
    part: "design",
    section: "Interaction and motion",
    title: "Motion that explains, never decorates",
    bullets: [
      "A question card grows into the question screen; Back reverses it",
      "Sheets slide up and swipe down; pull to refresh on Home",
      "Large titles shrink into a compact bar as you scroll",
      "Shared timing tokens; Reduce motion (device or Profile) makes every move a fade",
    ],
    scene: { tab: "discover" },
    visual: "motion",
  },
  {
    id: "dialogs",
    part: "design",
    section: "Interface elements",
    title: "Dialogs, message boxes and sheets",
    bullets: ["Every one has a safe default focused first and closes with Escape"],
    table: {
      columns: ["Element", "Where"],
      rows: [
        ["Confirm dialogs", "Discard your question? · Discard your answer? · Delete all my questions? · This might identify you"],
        ["Form dialog", "Report a question, with a reason to pick"],
        ["Bottom sheets", "Ask · a block's floors on the map · a teacher's card"],
        ["Toasts", "Posted to Class + Undo · Answer posted + View · Still offline"],
        ["Banners", "You're offline · Your question got an answer · Three heavy days note"],
        ["Inline messages", "Pick who should answer · Write your question first · No room called 'xyz'"],
      ],
    },
    scene: { tab: "home", offline: true },
  },
  {
    id: "progress",
    part: "design",
    section: "Interface elements",
    title: "Progress indicators and states",
    bullets: ["Waiting always has a shape, and every list has an empty state"],
    table: {
      columns: ["Indicator", "Where"],
      rows: [
        ["Spinner", "Posting… on Post and Post answer"],
        ["Skeletons", "For you and Discover lists while they load"],
        ["Step tracker", "Sent → Seen → Writing → Answered on your own question"],
        ["Live activity", "Typing dots: 'Mr. Usman is writing…' · a pulsing dot on the class on now"],
        ["Counts", "Bell count · characters left near the limit · intro '1 of 3'"],
        ["Empty states", "You're all caught up · No replies yet · Not sent yet + Retry"],
      ],
    },
    scene: { tab: "discover", question: "q-db-project-groups" },
  },
  {
    id: "content",
    part: "design",
    section: "Content and consistency",
    title: "Real content, one way of doing things",
    bullets: [
      "No placeholder text: real FAST blocks and rooms, BSCS timetable, course codes, Flex",
      "Questions students actually ask: sessionals, attendance, FYP, summer courses",
      "Roman Urdu where students use it; Jumu'ah break on Fridays",
      "One Back, one sheet, one dialog, one toast: the same behaviour everywhere",
      "Student and teacher forms validate the same way",
    ],
    scene: { tab: "discover" },
  },
  {
    id: "shneiderman",
    part: "design",
    section: "Design rules",
    title: "Shneiderman's eight golden rules",
    bullets: [],
    table: {
      columns: ["Rule", "In Rehnuma"],
      rows: [
        ["1. Consistency", "Tokens for every colour; lime only for selected; same Back, sheet and dialog"],
        ["2. Universal usability", "Large text, Reduce motion, full keyboard, screen-reader names, Roman Urdu"],
        ["3. Informative feedback", "Posting…, Posted to Class, Seen / Writing, the step tracker"],
        ["4. Dialogs that close", "Pick → write → Posting… → Posted, with Undo; Post answer → Answer posted → View"],
        ["5. Prevent errors", "Already asked?, privacy warning, Post says what's missing, character counter"],
        ["6. Easy reversal", "Undo, Edit, Take back, Discard asks first"],
        ["7. User in control", "Nothing posts by itself; one nudge only; notification settings"],
        ["8. Less to remember", "Level descriptions shown, draft kept, recent searches, room on every tile"],
      ],
    },
    scene: { tab: "home", ask: true },
  },
  {
    id: "norman",
    part: "design",
    section: "Design rules",
    title: "Norman's design principles",
    bullets: [],
    table: {
      columns: ["Principle", "In Rehnuma"],
      rows: [
        ["Visibility", "Five tabs always on screen; the bell's count; Up next right under the greeting"],
        ["Feedback", "Buttons squash on press; toasts; the tracker moves as a teacher reads and writes"],
        ["Constraints", "One level per question; 280-character questions; one nudge each"],
        ["Mapping", "The compass follows your heading; a room tile opens that room on the map"],
        ["Consistency", "Same patterns on the student and teacher side"],
        ["Affordances & signifiers", "Pin icon on rooms, grabber on sheets, chevrons on links"],
        ["Conceptual model", "Four circles with mascots = who answers; a question travels Sent → Answered"],
      ],
    },
    scene: { tab: "home" },
  },
  {
    id: "mandel",
    part: "design",
    section: "Design rules",
    title: "Theo Mandel's golden rules",
    bullets: [],
    table: {
      columns: ["Rule", "In Rehnuma"],
      rows: [
        ["Place users in control", "Back always returns; Escape closes; sheets swipe away; Undo; anonymity is your choice; Reduce motion"],
        ["Reduce memory load", "Recognise by mascot; tiles show day, time and room; draft kept; recent searches; 'Posting as' shown"],
        ["Make the interface consistent", "One token file; lime means selected; the same dialogs, Back and validation everywhere"],
      ],
    },
    scene: { tab: "profile" },
  },
  {
    id: "nielsen",
    part: "design",
    section: "Design rules",
    title: "Nielsen's ten heuristics",
    bullets: ["Every heuristic has a concrete feature behind it. Try the Wi-Fi icon in the status bar."],
    table: {
      columns: ["Heuristic", "In Rehnuma"],
      rows: [
        ["1. Visibility of status", "Step tracker, bell count, Posting…, offline banner"],
        ["2. Match the real world", "Roman Urdu search, Jumu'ah, real FAST rooms and blocks"],
        ["3. User control", "Undo, edit and take back, Back everywhere, Escape closes"],
        ["4. Consistency", "Lime only for selected; one token file; same patterns on both sides"],
        ["5. Error prevention", "Already asked?, privacy warning, confirm before discarding"],
        ["6. Recognition, not recall", "Mascots for levels, visible descriptions, recent searches"],
        ["7. Flexibility and efficiency", "Recent searches, starter chips, room links, keyboard arrows"],
        ["8. Minimalist design", "Three groups on Home, details behind a link"],
        ["9. Recover from errors", "Post says what's missing; offline: saved, Not sent yet, Retry"],
        ["10. Help", "First-run intro, Help me choose, How Rehnuma works"],
      ],
    },
    scene: { tab: "home", offline: true },
  },
  {
    id: "evaluation",
    part: "design",
    section: "Heuristic evaluation",
    title: "What we found, and what we changed",
    bullets: ["Severity on Nielsen's 0–4 scale; the full list is in the workbook"],
    table: {
      columns: ["Issue", "Heuristic", "Severity", "Change"],
      rows: [
        ["A question asked offline was lost", "9", "4", "Saved on the phone, Not sent yet, Retry"],
        ["Anonymous posts could reveal a roll number", "5", "3", "'This might identify you' before posting"],
        ["No sign of progress while waiting", "1", "3", "Sent → Seen → Writing → Answered tracker"],
        ["Post greyed out with no reason", "9", "3", "Post explains what's missing, beside it"],
        ["Next class below the fold", "8", "2", "Up next tiles under the greeting"],
        ["Read alerts vanished", "1", "2", "Bell and Notifications, New / Earlier"],
        ["Students forgot what 'Panel' means", "6", "2", "Description under the level picker; Help me choose"],
        ["Home felt like twelve floating cards", "8", "2", "Three tinted groups"],
        ["Retyping the same searches", "7", "1", "Recent searches"],
        ["Open: intro covers the whole site on desktop", "4", "1", "Keep it inside the phone frame"],
      ],
    },
    scene: { tab: "discover", question: "q-lab-seat-swap" },
  },
  {
    id: "a11y",
    part: "design",
    section: "Accessibility",
    title: "Accessible by default, and tested",
    bullets: [
      "Automated axe checks on every screen and overlay: zero violations",
      "Every text colour pair passes WCAG AA, computed from the tokens",
      "Full keyboard use; dialogs keep focus and return it; Escape closes",
      "Every control is named for screen readers; decorative mascots are hidden",
    ],
    scene: { tab: "profile" },
    visual: "contrast",
  },
  {
    id: "process",
    part: "design",
    section: "Process",
    title: "Thank you",
    bullets: [
      "Seven feedback rounds, each changed on the real screens",
      "Alternatives compared side by side in the live app",
      "257 automated tests that use the app by role and name, like a user",
      "Questions? Try the app on the right",
    ],
    scene: { tab: "home" },
  },
];
