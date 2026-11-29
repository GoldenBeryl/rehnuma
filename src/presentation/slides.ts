import { selectionForRoom } from "../campus/mapLink";
import type { Scene } from "./Director";

/** An optional visual shown under a slide's bullets. */
export type SlideVisual = "colours" | "type" | "shape" | "motion" | "heuristics" | "contrast";

export interface Slide {
  id: string;
  /** Small label above the title, e.g. "Design system". */
  section: string;
  title: string;
  /** Clean, short points shown on the slide. */
  bullets: string[];
  /** What to say: a little more detail than the bullets, in a speaking voice. */
  script: string;
  /** Where the live app goes while this slide is up. */
  scene: Scene;
  visual?: SlideVisual;
}

export const slides: readonly Slide[] = [
  {
    id: "intro",
    section: "Rehnuma · HCI project",
    title: "Calm student guidance for FAST Lahore",
    bullets: [
      "Rehnuma (رہنما) means guide: one place to ask, find and feel looked after",
      "Students ask questions; verified teachers answer",
      "Built mobile-first as a working prototype, not static screens",
      "Live on the right: everything on these slides is the real app",
    ],
    script:
      "Rehnuma is Urdu for 'guide'. It's a mobile app for FAST Lahore students to ask questions about courses, campus and university life, and get answers from verified teachers. Everything you'll see on the right is the working prototype, not a mock-up: each slide moves the app to the screen we're talking about, and you can tap around at any point. Over the next few minutes I'll walk through who it's for, how it's organised, the visual system, the motion, and how it holds up against Nielsen's heuristics and accessibility guidelines.",
    scene: { tab: "home" },
  },
  {
    id: "problem",
    section: "Users and problem",
    title: "Asking for help shouldn't feel risky",
    bullets: [
      "Students hesitate to ask: fear of looking silly, not knowing who to ask",
      "Answers are scattered across WhatsApp groups, notice boards and hallways",
      "Stress peaks around sessionals, and nobody notices",
      "Goal: make asking feel safe, quick and human",
    ],
    script:
      "We started from a simple observation: students often don't ask, not because they don't have questions, but because asking feels risky. They worry about looking silly, they don't know whether a TA, a course panel or an advisor is the right person, and the answers that do exist are scattered across WhatsApp groups and notice boards. On top of that, stress builds around exams and nobody notices. So our goal was three words: safe, quick and human. Safe means you can ask anonymously and nobody judges. Quick means answers and places are easy to find. Human means the app notices how you're doing.",
    scene: { tab: "home" },
  },
  {
    id: "structure",
    section: "Information architecture",
    title: "Five tabs, four circles",
    bullets: [
      "Home · Ask · Discover · Journey · Profile: flat, equal tabs",
      "Four circles decide who answers: Advisory, Panel, Class, Room",
      "Each circle has a mascot: Sage, Spark, Sprout, Buddy",
      "Question detail and Campus Map open over a tab; Back returns",
    ],
    script:
      "The app has five tabs, all equal and flat, so nothing is hidden behind a menu. Ask opens a sheet over whatever you're doing, because asking should never cost you your place. The key idea is the four circles. Advisory is for workload, wellbeing and planning; Panel is the course panel for syllabus and exams; Class is your own section's teachers and TAs; and Room is classmates in your room and section. Each circle has a mascot, so students recognise a level at a glance instead of remembering a name. Questions and the Campus Map open on top of a tab, and Back always takes you where you were.",
    scene: { tab: "home", scrollTo: '[data-group="people"]' },
  },
  {
    id: "home",
    section: "Home",
    title: "Three groups, not twelve floating cards",
    bullets: [
      "Today: mood check-in, then Up next as tiles (day, time, course, room), then any new answer",
      "Your people: circles and answers for your section",
      "Campus: a mini-map and Find a room",
      "Earlier, every section floated as its own card; feedback called it disjointed",
      "Grouping by shared background (Gestalt common region) reads as one page",
      "Ordering: the most time-sensitive thing, your next class, sits right under the greeting; a bell holds the rest",
    ],
    script:
      "Home went through the most change. Our first version had every section as its own floating white card with a shadow, and in feedback it felt disjointed, like twelve separate things. We prototyped three alternatives side by side in the real app and chose tinted groups. Home is now three soft blocks: Today, with your mood check-in and, right under it, your next classes as three tiles showing day, time, course and room, then any new answer; Your people, with your circles and answers from your section; and Campus, with a mini-map and room search. This uses the Gestalt principle of common region: things that share a background read as belonging together, so the page reads as three ideas instead of twelve boxes. We also reordered by urgency: in an earlier version Up next sat below the quote and a support note, so the one thing you need at 8 am was below the fold. Now it's the first thing after the greeting, each tile opens its room on the map, and a bell in the corner holds everything else that happened.",
    scene: { tab: "home" },
  },
  {
    id: "mood",
    section: "Emotional design",
    title: "An app that notices how you are",
    bullets: [
      "Four mascots act out the moods: calm, motivated, curious, overwhelmed",
      "Each pick brings a quote (Iqbal, Ghalib, Seneca, Curie…) and a next step",
      "Three Overwhelmed days in a row: a calm note with the advisor's office hours",
      "Greeting follows the day: Subah bakhair, Salam, Shaam bakhair",
      "Late at night the mascots doze",
    ],
    script:
      "The mood check-in is where the app tries to be emotionally intelligent. Instead of buttons, the four mascots act out the moods: Sprout breathes calmly, Spark hops, Buddy tilts its head with a question mark, and Sage droops. Picking one gives you a quote for the day, from poets like Iqbal and Ghalib or thinkers like Seneca and Marie Curie, and a gentle next step. If you pick Overwhelmed three days in a row, a quiet note appears with Dr. Sana's office hours and her room on the map. It's dismissible and it never nags. Small touches matter too: the greeting changes with the time of day in Roman Urdu, and late at night the mascots doze.",
    scene: { tab: "home" },
  },
  {
    id: "colour",
    section: "Design system · Colour",
    title: "A small palette with strict jobs",
    bullets: [
      "Violet is the brand: big moments only (mood stage, question hero)",
      "Ink #1C1450 for all text, including on violet; never white on violet",
      "Lime means selected, and only that: the current tab, your pick, Post",
      "Lilac, pink and blue tints mark Today, Your people and Campus",
      "Every colour is a token; components never use raw values",
    ],
    script:
      "The palette is small, and each colour has one job. Violet is the brand, used for big moments like the mood stage and the question header. All text is ink, a deep blue-violet, even on violet, because white on our violet fails contrast. Lime is reserved for exactly one meaning, selected: the current tab, the mood you picked, the Post button. Because it never appears anywhere else, students learn it instantly. The three tints, lilac, pink and blue, are the backgrounds of the three Home groups, and we reuse them elsewhere: Featured questions use the pink, Browse by level uses the blues. Every colour is a token in one file, so the system stays consistent.",
    scene: { tab: "discover" },
    visual: "colours",
  },
  {
    id: "type",
    section: "Design system · Type",
    title: "Four typefaces, each with a reason",
    bullets: [
      "Fraunces (soft serif) for headings: warm, bookish, not corporate",
      "Inter for everything you read or tap: built for screens",
      "Noto Nastaliq Urdu for Urdu poetry, in its proper script",
      "Patrick Hand only inside mascot speech bubbles",
      "Sizes in rem, so Profile's Large text scales the whole app",
    ],
    script:
      "We use four typefaces, and each earns its place. Fraunces, a soft serif, is for headings: it feels warm and a little bookish, which suits guidance rather than a corporate dashboard. Inter does all the reading and tapping, because it was designed for screens and stays clear at small sizes. Urdu poetry is set in Noto Nastaliq Urdu, the script it was written in, with an English translation beneath. And a handwriting face, Patrick Hand, appears only inside mascot speech bubbles, so it reads as the mascot's voice. We tried it for the mood words too, and it felt too playful, so we kept it to the bubbles. All sizes are in rem, which is what lets the Large text setting in Profile scale everything at once.",
    scene: { tab: "home" },
    visual: "type",
  },
  {
    id: "shape",
    section: "Design system · Shape and texture",
    title: "Soft, outlined, a little hand-made",
    bullets: [
      "Radius scale 12 / 18 / 28 / 36 px: pebbles, not boxes",
      "No floating shadows; panels are outlined, so they sit on the page",
      "A faint + and × pattern on violet; light paper grain on the page",
      "Rare hand-drawn touches: a sticker, an underline, a doodle arrow",
    ],
    script:
      "Shape carries a lot of the feeling. The corner radius scale goes from 12 to 36 pixels, so cards feel like pebbles rather than boxes. We removed floating shadows: panels have a thin outline instead, which makes them sit on the page rather than hover above it. Violet surfaces carry a faint pattern of small plus and times marks, and the page has a very light paper grain. We first put the grain on the coloured groups, but it dimmed them, so we moved it to the page background only. And there are a few rare hand-drawn touches, like the 'your people' sticker and the doodle arrow pointing at Find a room. They're kept rare on purpose, so they stay special.",
    scene: { tab: "home", scrollTo: '[data-group="campus"]' },
    visual: "shape",
  },
  {
    id: "ask",
    section: "Asking",
    title: "Asking, made safe and easy",
    bullets: [
      "Pick who answers by mascot; the level's description is always visible",
      "Not sure? 'Help me choose': Sage asks two questions and picks for you",
      "'Already asked?' shows matching questions as you type; your draft is kept",
      "Ask anonymously, with a warning if the post could still identify you",
      "Post never greys out: pressed early, it says what's missing and moves you there",
      "Posting… then 'Posted to Class' with Undo; closing a draft asks first",
    ],
    script:
      "The Ask sheet is where we put the most care into preventing errors. You pick who should answer by mascot, and the chosen level's description shows right under it, so you never have to remember what Panel means. If you're not sure, Help me choose has Sage ask two quick questions and pick the level for you. As you type, Already asked shows matching questions, which often answers you instantly and cuts duplicates; if you open one, your draft is waiting when you come back. You can post anonymously, and if your question mentions a roll number, phone number, email or your own name, we warn you before it goes out. The Post button is never a dead grey button: if you press it before picking a level or writing a question, it tells you which one is missing, right beside it, and moves you there. After posting there's an Undo, and closing a half-written question asks before throwing it away.",
    scene: { tab: "home", ask: true },
  },
  {
    id: "answers",
    section: "Answers and people",
    title: "Teachers as people, waiting with company",
    bullets: [
      "Every answer shows the teacher: avatar, office hours, room on the map",
      "Reactions: 🙏 helped · 💡 learned · 😅 same here · ❤️ thanks",
      "'Send thanks', and '11 students in 4B wondered the same'",
      "Your own question shows a step tracker: Sent → Seen → Writing → Answered",
      "The bell on Home lists answers, replies and your next class; New first",
      "Your own question can be nudged once after a day",
    ],
    script:
      "Answers are deliberately about people. Every verified answer shows the teacher with a friendly avatar, their office hours, and their room as a button that opens the campus map. Students can react with a small fixed set: helped, learned something, same here, and thanks. They can send a thank-you, and a line like '11 students in 4B wondered the same' reminds them they're not alone. Waiting is the most anxious moment in any Q&A app, so your own question has a step tracker: Sent, Seen, Writing, Answered, with the current step marked and who saw it. The bell on Home collects these moments, answers, replies and a reminder of your next class, with what's new on top. And if your own question has waited more than a day, you can send one gentle nudge.",
    scene: { tab: "discover", question: "q-lab-seat-swap" },
  },
  {
    id: "teacher",
    section: "Teacher side",
    title: "The other half: teachers answering",
    bullets: [
      "Profile → Teacher side opens 'Answer this question' as Ms. Mahnoor, Lab TA",
      "Opening it marks the question Seen; typing marks it Writing",
      "Starter chips for common openings; preview of sign-off and office hours",
      "Too short? It says why, beside the field; leaving a draft asks first",
      "Post → Posting… → the student's tracker completes and the bell lights up",
    ],
    script:
      "Rehnuma has two kinds of users, and the teacher side matters as much as the student side. In the prototype you reach it from Profile: Teacher side opens the answer screen as Ms. Mahnoor, the CS-12 lab TA, on a question Abdullah asked anonymously. Opening it is what marks the question as Seen, and as soon as she types, the student sees Writing. Starter chips speed up common openings, and a preview shows exactly what students will see under the answer: her sign-off and office hours with the room on the map. If she presses Post with nothing or too little written, the screen says why next to the field instead of greying out the button, and leaving with a draft asks first. When she posts, the student's tracker moves to Answered and a new notification appears on the bell.",
    scene: { tab: "profile", answer: { questionId: "q-lab-seat-swap", teacherId: "mahnoor-ali" } },
  },
  {
    id: "campus",
    section: "Campus",
    title: "Finding your way",
    bullets: [
      "A tilted 3D map of Blocks A–F with floors and every room",
      "Search forgives case and spacing: 'cs12' finds CS-12",
      "Understands Roman Urdu: 'lab kahan hai', 'canteen kahan'",
      "Compass and 'you are here'; room chips everywhere open the map",
      "Fridays: a Jumu'ah break slots into Up next",
    ],
    script:
      "The campus map is a tilted 3D model of FAST Lahore, Blocks A to F, with each floor and room. Search is forgiving: 'cs12', 'CS 12' and 'CS-12' all find the same room. It also understands Roman Urdu, the way students actually type: 'lab kahan hai' or 'canteen kahan' work, because we strip filler words and map everyday words like canteen to the names the campus uses. There's a compass and a 'you are here' marker, and every room you see anywhere in the app, in your timetable or a teacher's office hours, is a button that opens the map right there. And on Fridays, Up next includes the Jumu'ah break, because the app should fit students' real week.",
    scene: { tab: "home", map: selectionForRoom("CS-12") },
  },
  {
    id: "motion",
    section: "Motion",
    title: "Motion that explains, never decorates",
    bullets: [
      "A question card grows into the question screen; Back reverses it",
      "Sections arrive one after another; large titles shrink as you scroll",
      "Mascots bob, hop hello, lean on the nav bar, and stretch on pull-to-refresh",
      "Shared easing and timing tokens: 160 / 280 / 420 ms, gentle springs",
      "Reduced motion: device setting or Profile switch, and every movement rests",
    ],
    script:
      "Every animation is there to explain something. When you open a question, its card grows into the question screen, so you see where you came from, and Back reverses it. Sections arrive one after another, and Discover's big title shrinks into a compact bar as you scroll. The mascots give the app life: they bob, take turns hopping hello, one leans on the nav bar when you switch tabs, and Spark stretches when you pull to refresh. All motion shares a small set of timing and easing tokens, so it feels like one system. And it all respects reduced motion: if your device asks for it, or you switch it on in Profile, everything rests and screens simply fade.",
    scene: { tab: "discover" },
    visual: "motion",
  },
  {
    id: "heuristics",
    section: "Evaluation",
    title: "Nielsen's ten heuristics",
    bullets: [
      "Every heuristic has a concrete feature behind it",
      "Strongest: status, real-world match, user control, error prevention",
      "Added late to close gaps: help, offline recovery, efficiency",
      "Try it: tap the Wi-Fi icon in the status bar to go offline",
    ],
    script:
      "We used Nielsen's ten heuristics as a checklist, and made sure each one has a concrete feature behind it rather than a claim. The table shows the mapping. Visibility of status is the seen and writing indicators, posting states and the new-answer dot. Match with the real world is Roman Urdu, Jumu'ah and real FAST rooms. User control is Undo, edit and take back. Error prevention is Already asked and the privacy warning. In a later round we found three gaps, help, error recovery and efficiency, and closed them with the first-run intro and Help me choose, offline support with Retry, and recent searches. You can see the offline state on the right: questions asked now wait and post when you're back.",
    scene: { tab: "home", offline: true },
    visual: "heuristics",
  },
  {
    id: "a11y",
    section: "Accessibility",
    title: "Accessible by default, and tested",
    bullets: [
      "Automated axe checks on every screen and overlay: zero violations",
      "Every text colour pairing passes WCAG AA, worked out from the tokens",
      "Full keyboard use: radios move with arrows, dialogs keep focus, Escape closes",
      "Screen readers: every control is named; decorative mascots are hidden",
      "Large text and Reduce motion in Profile; 44 px touch targets",
    ],
    script:
      "Accessibility wasn't a final pass; it's tested on every change. Automated axe checks run on every screen and overlay, and they report zero violations. Colour contrast is worked out directly from the design tokens: text on our backgrounds ranges from about 6 to 15 to 1, and the lowest pairing, a faint ink kept for large text, is 4.6 to 1. Everything works from the keyboard: radio groups move with the arrow keys, dialogs keep focus inside and return it when they close, and Escape always backs out. Every control has a name for screen readers, while decorative mascots are hidden from them. Profile adds Large text and Reduce motion, and every touch target is at least 44 pixels.",
    scene: { tab: "profile" },
    visual: "contrast",
  },
  {
    id: "journey",
    section: "Journey and Profile",
    title: "A record, not a scoreboard",
    bullets: [
      "Journey: this week's moods, what you've shared, your questions",
      "Deliberately no streaks or points: missing a day shouldn't feel like failing",
      "Profile: your circles, text size, motion, notifications, help",
      "You stay in control: delete all your questions, with a clear confirm",
    ],
    script:
      "Journey is a quiet record of the semester: this week's moods as little mascot faces, what you've shared and received, and your own questions. We chose not to add streaks or points. They're common in apps, but they punish missed days, and for a wellbeing-adjacent app that's the wrong message. Profile brings together your circles, reading and motion settings, notification preferences, help including Dr. Sana's office hours, and full control over your data, including deleting all your questions behind a clear confirmation that defaults to keeping them.",
    scene: { tab: "journey" },
  },
  {
    id: "process",
    section: "Process",
    title: "How we built it",
    bullets: [
      "Six feedback rounds, each changed on real screens, not mock-ups",
      "Alternatives compared side by side in the live app (layouts, colours, fonts)",
      "Test-first: 257 automated tests through roles and names, like a user",
      "Thank you · Questions?",
    ],
    script:
      "We built Rehnuma in six feedback rounds. Each round changed the real app rather than mock-ups, so feedback was always on something people could use. When we weren't sure, we built alternatives side by side in the live app and chose by looking: three layouts for Home, different fonts for the moods, and different colour assignments for Discover. The app is covered by 257 automated tests that find things by role and name, the same way a screen reader user would, which also keeps it accessible as it changes. Thank you; we're happy to take questions, and feel free to try the app on the right.",
    scene: { tab: "home" },
  },
];
