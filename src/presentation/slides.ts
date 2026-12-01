import { selectionForRoom } from "../campus/mapLink";
import type { Scene } from "./Director";
import type { SlideElement } from "./specimens/Specimens";

/** A built-in visual shown under a slide's text. */
export type SlideVisual = "colours" | "type" | "shape" | "motion" | "contrast";

/** A small table under the text: the first column is the row's heading. */
export interface SlideTable {
  columns: string[];
  rows: string[][];
}

/** A philosophy or principle, and what it made us do. */
export interface SlidePoint {
  term: string;
  text: string;
}

/** A demo button: pressing it moves the live app to this scene (and plays its steps). */
export interface SlideAction {
  label: string;
  scene: Scene;
}

/** Part 1 shows every feature live; Part 2 explains why it is built that way. */
export type SlidePart = "demo" | "design";

export interface Slide {
  id: string;
  part: SlidePart;
  /** Small label above the title, e.g. "Why · Emotional design". */
  section: string;
  title: string;
  /** The argument of the slide in two or three sentences: the why. */
  lead?: string;
  /** Short points shown on the slide. */
  bullets: string[];
  /** Philosophy → decision pairs. */
  points?: SlidePoint[];
  /** Where the ideas come from. */
  sources?: string[];
  /** Where the live app goes while this slide is up (when the phone is shown). */
  scene: Scene;
  /** Show these elements on the right instead of the phone. */
  elements?: SlideElement[];
  /** Demo buttons under the slide. */
  actions?: SlideAction[];
  visual?: SlideVisual;
  table?: SlideTable;
}

const MY_QUESTION = "q-lab-seat-swap";

export const slides: readonly Slide[] = [
  // ======================= Part 1: the demo =======================
  {
    id: "intro",
    part: "demo",
    section: "Rehnuma · HCI project · Phase 4",
    title: "A guide who never makes you feel silly for asking",
    lead: "Rehnuma (رہنما) means guide. FAST Lahore students ask; verified teachers, TAs and advisors answer. Everything on the right is the working prototype, not a picture of it.",
    bullets: [
      "Part 1: every feature, live. Use the buttons under each slide to drive the phone",
      "Part 2: why it is built this way: emotional design, the philosophies behind it, and the evaluation",
    ],
    scene: { tab: "home" },
    actions: [
      { label: "Show the first-run intro", scene: { tab: "profile", steps: [{ press: "How Rehnuma works" }] } },
      { label: "Home", scene: { tab: "home" } },
    ],
  },
  {
    id: "home",
    part: "demo",
    section: "Demo · Home",
    title: "Home starts with how you feel",
    bullets: [
      "A greeting for the time of day, then one question: How's today feeling?",
      "Four mascots act out four moods; a pick brings a line to carry and a place to start",
      "A new answer to your question comes next, then Up next: your classes as tiles",
      "A tile opens that room on the campus map",
    ],
    scene: { tab: "home" },
    actions: [
      { label: "Feeling calm", scene: { tab: "home", steps: [{ press: "Calm" }] } },
      { label: "Feeling overwhelmed", scene: { tab: "home", steps: [{ press: "Overwhelmed" }] } },
      { label: "Read the new answer", scene: { tab: "home", steps: [{ press: "Read the answer" }] } },
      { label: "Class tile → map", scene: { tab: "home", scrollTo: ".up-next", steps: [{ click: ".class-tile__button" }] } },
    ],
  },
  {
    id: "home-people",
    part: "demo",
    section: "Demo · Home",
    title: "Your people and your campus",
    bullets: [
      "Your circles: Advisory, Panel, Class, Room; a tap opens that circle's questions",
      "For you: answers from your own 4B classes",
      "Campus: a still mini-map and Find a room",
      "Pull down to refresh",
    ],
    scene: { tab: "home", scrollTo: '[data-group="people"]' },
    actions: [
      { label: "Open the Panel circle", scene: { tab: "home", scrollTo: '[data-group="people"]', steps: [{ press: "Panel circle" }] } },
      { label: "For you", scene: { tab: "home", scrollTo: '[data-section="for-you"]' } },
      { label: "Campus", scene: { tab: "home", scrollTo: '[data-group="campus"]' } },
    ],
  },
  {
    id: "ask",
    part: "demo",
    section: "Demo · Ask",
    title: "Asking, made safe and easy",
    bullets: [
      "Pick who answers by mascot; not sure? Help me choose asks two questions",
      "Optional course tag; 'Already asked?' suggestions while you type",
      "Ask anonymously, with a check that the text doesn't give you away",
      "Post never greys out: pressed early, it says what's missing",
    ],
    scene: { tab: "home", ask: true },
    actions: [
      { label: "Open Ask", scene: { tab: "home", ask: true } },
      { label: "Help me choose", scene: { tab: "home", ask: true, steps: [{ press: "Help me choose" }] } },
      { label: "Press Post too early", scene: { tab: "home", ask: true, steps: [{ press: "Post" }] } },
      {
        label: "Already asked?",
        scene: { tab: "home", ask: true, steps: [{ press: "Room" }, { type: [".ask__text", "Can I swap my lab machine in CS-12"] }] },
      },
      {
        label: "Privacy check",
        scene: {
          tab: "home",
          ask: true,
          steps: [
            { press: "Class" },
            { type: [".ask__text", "My roll number is 22L-1234, can I retake Quiz 2?"] },
            { click: '.ask__anon [role="switch"]' },
            { press: "Post" },
          ],
        },
      },
    ],
  },
  {
    id: "question",
    part: "demo",
    section: "Demo · Questions and answers",
    title: "Waiting with company",
    bullets: [
      "Your own question shows where it is: Sent → Seen → Writing → Answered",
      "Answers come from people: name, verified badge, office hours, their room",
      "React 🙏 💡 😅 ❤️, send thanks, see who else wondered the same",
      "One gentle nudge after a day; ⋯ to edit, take back or report",
    ],
    scene: { tab: "discover", question: MY_QUESTION },
    actions: [
      { label: "My question's tracker", scene: { tab: "discover", question: MY_QUESTION } },
      { label: "Someone is writing", scene: { tab: "discover", question: "q-db-project-groups" } },
      { label: "An answered question", scene: { tab: "discover", question: "q-workload-overwhelmed" } },
      { label: "More menu", scene: { tab: "discover", question: MY_QUESTION, steps: [{ press: "More" }] } },
    ],
  },
  {
    id: "discover",
    part: "demo",
    section: "Demo · Discover",
    title: "Find an answer before you ask",
    bullets: [
      "One search over questions, teachers and rooms, in English or Roman Urdu",
      "Featured, Browse by level, verified teachers with office hours",
      "The feed six at a time, with level and Answered / Unanswered filters",
      "The bell lives here, with a dot when something is new",
    ],
    scene: { tab: "discover" },
    actions: [
      { label: "Search 'lab kahan hai'", scene: { tab: "discover", steps: [{ type: [".discover-search__input", "lab kahan hai"] }] } },
      { label: "Browse a level", scene: { tab: "discover", scrollTo: ".level-card", steps: [{ click: ".level-card" }] } },
      { label: "Show more", scene: { tab: "discover", scrollTo: ".feed__more", steps: [{ click: ".feed__more" }] } },
      { label: "A teacher's card", scene: { tab: "discover", scrollTo: '[data-section="teachers"]', steps: [{ press: "Dr. Sana Iqbal" }] } },
    ],
  },
  {
    id: "notifications",
    part: "demo",
    section: "Demo · Notifications",
    title: "Everything that happened, in one place",
    bullets: [
      "A dot on the Discover tab and on the bell, not a count to clear",
      "New, then Earlier: answers, Seen and Writing, replies, your next class",
      "Tapping one goes there and marks it read",
      "Turn off answer alerts in Profile and they leave the list and the dot",
    ],
    scene: { tab: "discover" },
    actions: [
      { label: "The dot", scene: { tab: "discover" } },
      { label: "Open Notifications", scene: { tab: "discover", notifications: true } },
      { label: "Mark all as read", scene: { tab: "discover", notifications: true, steps: [{ press: "Mark all as read" }] } },
    ],
  },
  {
    id: "campus",
    part: "demo",
    section: "Demo · Campus map",
    title: "Finding your way",
    bullets: [
      "A tilted map of Blocks A–F with floors and every room",
      "Search forgives case, spacing and Roman Urdu: 'cs12', 'canteen kahan'",
      "Compass and 'you are here'",
      "Every room anywhere in the app is a link to it here",
    ],
    scene: { tab: "home", map: selectionForRoom("CS-12") },
    actions: [
      { label: "CS-12", scene: { tab: "home", map: selectionForRoom("CS-12") } },
      { label: "Search 'canteen kahan'", scene: { tab: "home", map: {}, steps: [{ type: [".map-search__input", "canteen kahan"] }] } },
    ],
  },
  {
    id: "offline",
    part: "demo",
    section: "Demo · Offline",
    title: "When the Wi-Fi drops, nothing is lost",
    bullets: [
      "Tap the Wi-Fi icon in the status bar to go offline",
      "A calm banner: you can still read; new questions wait",
      "A question asked offline is kept as 'Not sent yet' and sends itself when you're back",
    ],
    scene: { tab: "home", offline: true },
    actions: [
      { label: "Go offline", scene: { tab: "home", offline: true } },
      {
        label: "Ask while offline",
        scene: {
          tab: "home",
          offline: true,
          ask: true,
          steps: [{ press: "Room" }, { type: [".ask__text", "Is the E-Block quiet room open after 4?"] }, { press: "Post" }],
        },
      },
      { label: "Back online", scene: { tab: "journey" } },
    ],
  },
  {
    id: "journey",
    part: "demo",
    section: "Demo · Journey and Profile",
    title: "A record, not a scoreboard",
    bullets: [
      "Journey: this week's moods, what you've shared, your questions; no streaks",
      "Profile: circles, Text size, Reduce motion, notifications, help, shortcuts",
      "Shortcuts for everyday users: swipe between tabs, N to ask, / to search",
    ],
    scene: { tab: "journey" },
    actions: [
      { label: "Journey", scene: { tab: "journey" } },
      { label: "Profile", scene: { tab: "profile" } },
      { label: "Large text", scene: { tab: "profile", steps: [{ press: "Large" }] } },
      { label: "Standard text", scene: { tab: "profile", steps: [{ press: "Standard" }] } },
    ],
  },
  {
    id: "teacher",
    part: "demo",
    section: "Demo · Teacher side",
    title: "The other half: teachers answering",
    bullets: [
      "Profile → Teacher side: answer as Ms. Mahnoor, Lab TA",
      "Opening marks the question Seen; typing marks it Writing",
      "Post → the student's tracker completes and their dot lights up",
      "Or reply with a voice note: it's written down as the teacher speaks, and the transcript always posts with it",
    ],
    scene: { tab: "profile", answer: { questionId: MY_QUESTION, teacherId: "mahnoor-ali" } },
    actions: [
      { label: "Answer as Mahnoor", scene: { tab: "profile", answer: { questionId: MY_QUESTION, teacherId: "mahnoor-ali" } } },
      {
        label: "Write and post",
        scene: {
          tab: "profile",
          answer: { questionId: MY_QUESTION, teacherId: "mahnoor-ali" },
          steps: [{ type: [".answer-screen__text", "Yes, take any free machine in the back row and tell me which one is broken."] }, { press: "Post answer" }],
        },
      },
      { label: "The student's view", scene: { tab: "discover", question: MY_QUESTION } },
      { label: "A voice-note answer", scene: { tab: "discover", question: "q-workload-overwhelmed", scrollTo: ".voice-note" } },
    ],
  },
  {
    id: "inclusive",
    part: "demo",
    section: "Demo · Access for everyone",
    title: "Getting around campus, for everyone",
    bullets: [
      "Discover → Getting around: step-free entrances, lifts, accessible washrooms and quiet rooms, block by block",
      "A list first, with Show on map: screen readers can't use a map",
      "A broken lift is said in words at the top; every block says when it was last checked",
      "Report a problem: two taps, the block already filled in, Undo after sending",
    ],
    scene: { tab: "discover", scrollTo: ".access" },
    actions: [
      { label: "Getting around", scene: { tab: "discover", scrollTo: ".access" } },
      { label: "Report a broken lift", scene: { tab: "discover", scrollTo: ".access", steps: [{ press: "Report a problem in C-Block" }] } },
      { label: "Speak a question", scene: { tab: "home", ask: true } },
    ],
  },

  // ======================= Part 2: the why =======================
  {
    id: "why-problem",
    part: "design",
    section: "Why · The problem",
    title: "The problem is emotional, not informational",
    lead: "Students already have Flex, emails and WhatsApp groups. What stops them asking is the feeling around it: looking slow in front of classmates, bothering a teacher, being identified. So we treated every screen as a way to lower the emotional cost of asking.",
    bullets: [],
    points: [
      { term: "Help-seeking avoidance", text: "Students who most need help often avoid asking because it threatens how they look to others. → Anonymous asking, and '11 students wondered the same'." },
      { term: "Power distance", text: "In a high power-distance culture the gap to a teacher feels large. → Teachers appear as people: name, sign-off, office hours, 'Send thanks'." },
      { term: "Uncertainty", text: "After asking, silence feels like rejection. → The question tracker shows it was seen and someone is writing." },
    ],
    sources: ["Ryan & Pintrich (1997), help-seeking avoidance", "Hofstede, power distance (Pakistan: 55)"],
    scene: { tab: "home" },
    elements: ["anonymous", "wondered", "typing"],
  },
  {
    id: "why-norman",
    part: "design",
    section: "Why · Emotional design",
    title: "Designing for three levels of emotion",
    lead: "Don Norman separates how a design feels at first sight, while you use it, and when you think back on it. We designed each level on purpose, because a calm-looking app that fails in use, or works but leaves you guilty, isn't emotionally intelligent.",
    bullets: [],
    points: [
      { term: "Visceral (first glance)", text: "Soft clay mascots, rounded shapes and a violet stage say 'safe' before a word is read." },
      { term: "Behavioural (in use)", text: "Every press answers: squash, Posting…, a toast. Nothing is ever greyed out without a reason." },
      { term: "Reflective (afterwards)", text: "Journey is a record with no streaks; a line from Iqbal to carry the day. You leave feeling looked after, not measured." },
    ],
    sources: ["Norman, Emotional Design (2004)"],
    scene: { tab: "home" },
    elements: ["emotion-levels", "mascots", "buttons"],
  },
  {
    id: "why-walter",
    part: "design",
    section: "Why · Emotional design",
    title: "Delight is earned from the bottom up",
    lead: "Aarron Walter's hierarchy puts functional, reliable and usable below pleasurable. A cute mascot on an app that loses your question is an insult. So reliability came first (offline questions are kept), and delight sits only on top of it.",
    bullets: [],
    points: [
      { term: "Functional", text: "Verified teachers answer real questions about FAST." },
      { term: "Reliable", text: "Offline questions are saved and sent; Undo after posting." },
      { term: "Usable", text: "One tap to ask, Help me choose, Post that explains itself." },
      { term: "Pleasurable", text: "The first question gets a warm moment; mascots react to your mood." },
    ],
    sources: ["Walter, Designing for Emotion (2011)", "Kahneman, peak–end rule"],
    scene: { tab: "home" },
    elements: ["hierarchy", "celebration"],
  },
  {
    id: "why-mood",
    part: "design",
    section: "Why · The mood check-in",
    title: "Naming a feeling makes it smaller",
    lead: "Putting a feeling into words reduces its intensity: affect labelling. So Home opens by asking how today feels, with four plain words instead of a 1–10 score that feels like a test. The answer changes what the app offers, never how it judges you.",
    bullets: [],
    points: [
      { term: "Affect labelling", text: "Four words: Calm, Motivated, Curious, Overwhelmed. Picking one is the intervention." },
      { term: "Hick's law", text: "Four choices, not ten: deciding is instant when you're already tired." },
      { term: "Empathy through motion", text: "The mascot acts the mood (a droop, a hop) and says a few warm words, no advice." },
      { term: "Care without alarm", text: "Three Overwhelmed days bring a quiet note with the advisor's hours, dismissible, never a red warning." },
    ],
    sources: ["Lieberman et al. (2007), Putting feelings into words", "Hick–Hyman law"],
    scene: { tab: "home" },
    elements: ["mood", "safety-note"],
  },
  {
    id: "why-visceral",
    part: "design",
    section: "Why · Look and feel",
    title: "Soft, round and a little cute, on purpose",
    lead: "People prefer curved objects and read sharp angles as threat; baby-like proportions make us softer and more patient. For an app about asking when you're unsure, the look itself should lower your guard. Attractive designs are also judged easier to use.",
    bullets: [],
    points: [
      { term: "Curvature", text: "Pill buttons and pebble panels (radius 12–36): nothing pointed." },
      { term: "Baby schema", text: "Round mascots with big heads guide each circle; they never carry facts, only feelings." },
      { term: "Aesthetic–usability effect", text: "Calm polish buys patience while a teacher is still writing." },
      { term: "Colour with one job each", text: "Violet for brand moments, ink for text, lime only for 'this one is selected'." },
    ],
    sources: ["Bar & Neta (2006), curved visual objects", "Lorenz; Glocker et al. (2009), baby schema", "Kurosu & Kashimura (1995)"],
    scene: { tab: "home" },
    elements: ["shapes", "mascots", "palette"],
  },
  {
    id: "why-waiting",
    part: "design",
    section: "Why · Waiting",
    title: "Waiting is easier when you can see the work",
    lead: "People value a result more, and wait more patiently, when they can see the effort behind it: the labour illusion. So your question shows Seen and Writing, a teacher's name appears while they type, and you may nudge once. Once, so teachers are respected too.",
    bullets: [],
    points: [
      { term: "Operational transparency", text: "Sent → Seen → Writing → Answered, moved by the teacher's real actions." },
      { term: "Social presence", text: "'Mr. Usman is writing…' turns an empty wait into company." },
      { term: "Visibility of status (Nielsen 1)", text: "A dot on Discover and the bell when something changes." },
    ],
    sources: ["Buell & Norton (2011), The labour illusion", "Nielsen, heuristic 1"],
    scene: { tab: "discover", question: MY_QUESTION },
    elements: ["tracker", "typing", "bell"],
  },
  {
    id: "why-feedback",
    part: "design",
    section: "Why · Feedback",
    title: "Every press answers back",
    lead: "Norman's feedback principle and Shneiderman's 'informative feedback' say the same thing: never leave a person wondering if it worked. We gave every control four visible states, and refused disabled buttons, because a greyed-out Post explains nothing and feels like a locked door.",
    bullets: [],
    points: [
      { term: "Rest → pressed → busy → done", text: "A squash on press, 'Posting…' with a spinner, then 'Posted to Class'." },
      { term: "Explain, don't disable", text: "Pressing Post early says 'Write your question first.' beside the field and moves focus there." },
      { term: "Closure (Shneiderman 4)", text: "Each flow ends with a clear finish: a toast with View or Undo." },
    ],
    sources: ["Norman, The Design of Everyday Things", "Shneiderman, eight golden rules 3 and 4", "Nielsen, heuristic 9"],
    scene: { tab: "home", ask: true },
    elements: ["buttons", "post-error"],
  },
  {
    id: "why-forgiveness",
    part: "design",
    section: "Why · Forgiveness",
    title: "Mistakes are safe here",
    lead: "Confirmation boxes train people to click 'Yes' without reading; Undo actually saves them. So posting is instant with Undo, and we confirm only when something would be lost for good, with the safe choice focused first. Error words blame no one.",
    bullets: [],
    points: [
      { term: "Undo over 'Are you sure?'", text: "Posted to Class · Undo. Take back and Edit later, too." },
      { term: "Confirm only real loss", text: "Discard your question? opens on 'Keep editing'." },
      { term: "Prevention as care", text: "An anonymous post with a roll number asks 'This might identify you' before it goes." },
    ],
    sources: ["Raskin, The Humane Interface (2000)", "Shneiderman rule 6: easy reversal", "Nielsen heuristics 3 and 5"],
    scene: { tab: "home", ask: true },
    elements: ["toast-undo", "discard", "privacy"],
  },
  {
    id: "why-calm",
    part: "design",
    section: "Why · Calm technology",
    title: "Calm, not compulsive",
    lead: "Calm technology informs without demanding attention: it lives in the periphery and moves to the centre only when needed. Students are already overloaded, so Rehnuma never competes for their time: no streaks, no counts to clear, at most one gentle evening check-in.",
    bullets: [],
    points: [
      { term: "Periphery", text: "A dot on the bell and the Discover tab, not a red number." },
      { term: "Self-determination", text: "Autonomy over obligation: missing a day costs nothing." },
      { term: "Respect for attention", text: "Notification settings that really change what you get." },
    ],
    sources: ["Weiser & Brown (1995), Designing Calm Technology", "Case, Calm Technology (2015)", "Deci & Ryan, self-determination theory"],
    scene: { tab: "discover" },
    elements: ["bell", "no-streak"],
  },
  {
    id: "why-culture",
    part: "design",
    section: "Why · Cultural fit",
    title: "It speaks like Lahore",
    lead: "Matching the real world (Nielsen 2) means the student's real world: Roman Urdu, a Salam at noon, Jumu'ah on Friday, real blocks and rooms, Iqbal in Nastaliq. Being understood in your own words is itself an emotional signal: this was made for you.",
    bullets: [],
    points: [
      { term: "Language", text: "'lab kahan hai' and 'canteen kahan' just work; English stays the main language." },
      { term: "Rhythm of the day", text: "Subah, Salam, Shaam, Shab bakhair; a Jumu'ah break in Up next." },
      { term: "Real content", text: "FAST blocks A–F, CS-12, Flex, sessionals: no placeholder text anywhere." },
    ],
    sources: ["Nielsen, heuristic 2"],
    scene: { tab: "discover" },
    elements: ["greeting", "roman-search", "type"],
  },
  {
    id: "why-reliable",
    part: "design",
    section: "Why · Reliability",
    title: "Trust is built when things go wrong",
    lead: "Campus Wi-Fi drops. Losing a question you worked up the courage to ask is the worst moment the app could create, so it was our only severity-4 finding. Now the app says so calmly, keeps the question, and sends it when the connection returns.",
    bullets: [],
    points: [
      { term: "Plain language (Nielsen 9)", text: "'You're offline. You can still read.' No codes, no red." },
      { term: "Recovery", text: "Not sent yet + Retry, and an automatic send on reconnect." },
    ],
    sources: ["Nielsen, heuristic 9", "Walter: reliable before pleasurable"],
    scene: { tab: "home", offline: true },
    elements: ["offline"],
  },

  // ---------- The rubric, each with its why ----------
  {
    id: "navigation",
    part: "design",
    section: "Navigation",
    title: "Five tabs, four circles, every path one tap from Home",
    lead: "A flat tab bar keeps every place visible (recognition, not recall), and Ask is a sheet over any tab so asking never costs you your place.",
    bullets: [],
    table: {
      columns: ["From", "Path"],
      rows: [
        ["Home", "Mood → suggestion → Discover · Up next tile → map · New answer → question"],
        ["Ask", "Help me choose · Already asked? → question (draft kept) → Post → toast → Undo"],
        ["Discover", "Bell → Notifications · Search · Browse by level · Teacher → room → map"],
        ["Question", "⋯ → Edit · Take back · Report · Reactions · Send thanks · Nudge"],
        ["Profile", "Text size · Reduce motion · Help · Shortcuts · Teacher side"],
      ],
    },
    scene: { tab: "home" },
  },
  {
    id: "visual",
    part: "design",
    section: "Visual design",
    title: "Type, colour and space that stay out of the way",
    lead: "The visual system is small so it can be strict: when lime only ever means 'selected', the eye finds the selection pre-attentively, and when groups are tinted regions, no dividers are needed.",
    bullets: [
      "Fraunces for headings and times, Inter for reading, Nastaliq for Urdu, a hand font only in speech bubbles",
      "Violet for brand moments, ink for all text, lime only for selected",
      "One column, 4-point spacing, radius 12–36, 44 px touch targets",
    ],
    scene: { tab: "home" },
    elements: ["type", "palette", "groups"],
  },
  {
    id: "principles",
    part: "design",
    section: "Screen design",
    title: "The five principles of screen layout",
    lead: "Home shows all five at once.",
    bullets: [],
    table: {
      columns: ["Principle", "In Rehnuma, and why"],
      rows: [
        ["Grouping", "Three tinted groups: Gestalt common region beats twelve floating cards"],
        ["Ordering", "Feeling first, then what's new, then what's next: the order a student thinks in"],
        ["Alignment", "One left edge; Up next tiles on a three-column grid; tabular numbers for times"],
        ["Whitespace", "More space between groups than inside them, so no dividers are needed"],
        ["Decoration", "Rare and with a job: mascots for circles, a faint + × pattern on violet"],
      ],
    },
    scene: { tab: "home" },
  },
  {
    id: "elements",
    part: "design",
    section: "Interface elements",
    title: "Dialogs, messages and progress",
    lead: "Each element type has one job, so it means the same thing everywhere.",
    bullets: [],
    table: {
      columns: ["Element", "Where"],
      rows: [
        ["Confirm dialogs", "Discard your question? · Delete all my questions? · This might identify you"],
        ["Toasts", "Posted to Class + Undo · Answer posted + View · Your first question!"],
        ["Banners", "You're offline · Your question got an answer · Three heavy days"],
        ["Inline messages", "Pick who should answer · Write your question first"],
        ["Progress", "Posting… spinner · skeletons · Sent → Answered tracker · typing dots"],
        ["Empty states", "You're all caught up · Nothing here yet + Ask a question"],
      ],
    },
    scene: { tab: "home" },
    elements: ["toast-undo", "discard", "tracker"],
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
        ["1. Consistency", "One token file; lime only for selected; the same Back, sheet and dialog"],
        ["2. Universal usability", "Large text, Reduce motion, keyboard shortcuts, screen-reader names, Roman Urdu"],
        ["3. Informative feedback", "Posting…, Posted to Class, Seen / Writing, the dot"],
        ["4. Dialogs that close", "Pick → write → Posting… → Posted, with Undo"],
        ["5. Prevent errors", "Already asked?, privacy check, course tag, character counter"],
        ["6. Easy reversal", "Undo, Edit, Take back, Discard asks first"],
        ["7. User in control", "Nothing posts by itself; one nudge; settings that work"],
        ["8. Less to remember", "Level descriptions shown, draft kept, recent searches"],
      ],
    },
    scene: { tab: "home", ask: true },
    elements: [
      { id: "palette", rule: "1 · Strive for consistency" },
      { id: "reduce-motion", rule: "2 · Universal usability" },
      { id: "buttons", rule: "3 · Informative feedback" },
      { id: "tracker", rule: "4 · Dialogs that yield closure" },
      { id: "post-error", rule: "5 · Prevent errors, simple handling" },
      { id: "toast-undo", rule: "6 · Easy reversal of actions" },
    ],
  },
  {
    id: "universal",
    part: "design",
    section: "Design rules · Shneiderman's rule 2",
    title: "Universal usability: one app that works for everyone",
    lead: "Shneiderman's second rule asks a design to serve diverse users: novices and experts, different abilities, ages, languages and conditions. The test is that each feature helps one group without getting in anyone else's way: no special version, no separate mode you have to find.",
    bullets: [],
    table: {
      columns: ["Who", "What Rehnuma does"],
      rows: [
        ["First-time users", "A five-page intro, again any time from Profile; Ask helps you pick who answers"],
        ["Frequent users", "N opens Ask, / jumps to search, swipe sideways between tabs"],
        ["Low vision, dyslexia", "Large text, Easier reading (Atkinson Hyperlegible), contrast tested to WCAG AA"],
        ["Motion-sensitive, ADHD", "Reduce motion and Focus mode: nothing moves, no decoration"],
        ["Slow readers, motor needs", "44 px targets; Give me more time keeps Undo until you close it"],
        ["Screen readers, keyboard", "Every control named, full keyboard use, axe checks on every screen"],
        ["Colour-blind", "Selected is a ✓ and bold, never colour alone"],
        ["Language", "Search understands Roman Urdu: 'canteen kahan hai'"],
        ["Can't type, can't hear", "Voice typing in Ask; teacher voice notes always carry a transcript"],
        ["Physical access", "Getting around: lifts, ramps, accessible washrooms, as a list before a map"],
        ["Weak connection", "Offline banner; questions wait and post when you're back"],
      ],
    },
    sources: ["Shneiderman, Designing the User Interface, rule 2", "Shneiderman (2000), Universal usability"],
    scene: { tab: "profile" },
    elements: [
      { id: "reduce-motion", rule: "Abilities · settings that really work" },
      { id: "contrast", rule: "Abilities · readable for low vision" },
      { id: "roman-search", rule: "Language · search how you talk" },
      { id: "offline", rule: "Conditions · still useful offline" },
    ],
    actions: [
      { label: "Novice: the intro", scene: { tab: "profile", steps: [{ press: "How Rehnuma works" }] } },
      { label: "Large text", scene: { tab: "profile", steps: [{ press: "Large" }] } },
      { label: "Standard text", scene: { tab: "profile", steps: [{ press: "Standard" }] } },
      { label: "Search 'lab kahan hai'", scene: { tab: "discover", steps: [{ type: [".discover-search__input", "lab kahan hai"] }] } },
      { label: "Getting around", scene: { tab: "discover", scrollTo: ".access" } },
      { label: "Go offline", scene: { tab: "home", offline: true } },
    ],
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
        ["Visibility", "Five tabs always on screen; the dot; Up next right under the mood"],
        ["Feedback", "Buttons squash on press; toasts; the tracker moves as a teacher reads"],
        ["Constraints", "One circle per question; 280-character questions; one nudge"],
        ["Mapping", "The compass follows your heading; a room tile opens that room"],
        ["Consistency", "Same patterns on the student and teacher side"],
        ["Affordances & signifiers", "Grabber on sheets, chevrons on links, pins on rooms"],
        ["Conceptual model", "Four circles = who answers; a question travels Sent → Answered"],
      ],
    },
    scene: { tab: "home" },
    elements: [
      { id: "tracker", rule: "Visibility · see the work happen" },
      { id: "buttons", rule: "Feedback · every press answers" },
      { id: "discard", rule: "Constraints · the safe choice is focused" },
      { id: "palette", rule: "Consistency · one colour, one job" },
      { id: "groups", rule: "Mapping · related things share a region" },
      { id: "shapes", rule: "Affordance · round, raised, pressable" },
    ],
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
        ["Place users in control", "Back, Escape, swipe-down sheets, Undo, anonymity by choice, Reduce motion, shortcuts"],
        ["Reduce memory load", "Circles named by level only; tiles show day, time and room; draft kept"],
        ["Make the interface consistent", "One token file; the same dialogs, Back and validation everywhere"],
      ],
    },
    scene: { tab: "profile" },
    elements: [
      { id: "toast-undo", rule: "Users in control · undo anything" },
      { id: "discard", rule: "Users in control · nothing lost by accident" },
      { id: "bell", rule: "Reduce memory load · one place for news" },
      { id: "roman-search", rule: "Reduce memory load · search how you talk" },
      { id: "type", rule: "Consistent · every type style has one job" },
    ],
  },
  {
    id: "nielsen",
    part: "design",
    section: "Design rules",
    title: "Nielsen's ten heuristics",
    bullets: [],
    table: {
      columns: ["Heuristic", "In Rehnuma"],
      rows: [
        ["1. Visibility of status", "Tracker, the dot, Posting…, offline banner"],
        ["2. Match the real world", "Roman Urdu, Jumu'ah, real FAST rooms, Room = lab staff and classmates"],
        ["3. User control", "Undo, edit and take back, Back everywhere, Escape closes"],
        ["4. Consistency", "Lime only for selected; one date format; intro inside the phone"],
        ["5. Error prevention", "Already asked?, privacy check, course tag"],
        ["6. Recognition, not recall", "Hint beside the mood picker, level descriptions, one name per circle"],
        ["7. Flexibility and efficiency", "Swipe between tabs, N and / shortcuts, recent searches"],
        ["8. Minimalist design", "Three groups, the day said once, the feed six at a time"],
        ["9. Recover from errors", "Post says what's missing; Not sent yet + Retry"],
        ["10. Help", "First-run intro, Help me choose, Shortcuts list"],
      ],
    },
    scene: { tab: "home", offline: true },
    elements: [
      { id: "buttons", rule: "1 · Visibility of system status" },
      { id: "greeting", rule: "2 · Match the real world" },
      { id: "toast-undo", rule: "3 · User control and freedom" },
      { id: "palette", rule: "4 · Consistency and standards" },
      { id: "discard", rule: "5 · Error prevention" },
      { id: "roman-search", rule: "7 · Flexibility and efficiency" },
      { id: "bell", rule: "8 · Aesthetic and minimalist" },
      { id: "post-error", rule: "9 · Recover from errors" },
    ],
  },
  {
    id: "evaluation",
    part: "design",
    section: "Heuristic evaluation",
    title: "What we found, and what we changed",
    lead: "Severity on Nielsen's 0–4 scale; the full workbook is a separate PDF.",
    bullets: [],
    table: {
      columns: ["Issue", "Heuristic", "Severity", "Change"],
      rows: [
        ["A question asked offline was lost", "9", "4", "Saved, Not sent yet, Retry"],
        ["Anonymous posts could reveal a roll number", "5", "3", "'This might identify you'"],
        ["No sign of progress while waiting", "1", "3", "Sent → Answered tracker"],
        ["Notifications only reachable from Home", "1", "3", "Bell on Discover, dot on the tab"],
        ["'Room' said classmates, staff answered", "2", "3", "Lab staff and classmates"],
        ["Two names per circle", "6", "3", "Level names only"],
        ["Mood hint far from the picker", "6", "3", "Hint beside the moods"],
        ["Post greyed out with no reason", "9", "3", "Post says what's missing"],
        ["No course on a question", "5", "2", "Optional course tag"],
        ["16 questions in one list", "8", "2", "Six at a time"],
        ["No shortcuts for regulars", "7", "2", "Swipe tabs, N, /"],
        ["Intro covered the whole site", "4", "1", "Inside the phone"],
      ],
    },
    scene: { tab: "discover" },
  },
  {
    id: "a11y",
    part: "design",
    section: "Accessibility",
    title: "Emotionally intelligent includes everyone",
    lead: "Care that only reaches some users isn't care. We designed for students and teachers with different abilities, and checked ourselves against WCAG 2.2 and the mistakes designers most often make.",
    bullets: [
      "Focus mode (ADHD, migraines, exam week): no decoration, nothing moves",
      "Easier reading: Atkinson Hyperlegible, wider letter and line spacing",
      "Undo stays long enough to reach: pauses on focus, closes with ×, or stays until closed",
      "Voice typing in Ask, always editable before posting; typing stays just as easy",
      "Teacher voice notes always carry a transcript, with speed control",
      "Selected never shown by colour alone (✓ and weight); tap targets 44 px",
      "Axe checks on every screen, full keyboard use, every control named",
    ],
    scene: { tab: "profile" },
    elements: ["reduce-motion", "contrast"],
  },
  {
    id: "research",
    part: "design",
    section: "Research",
    title: "The research behind the decisions",
    bullets: [],
    table: {
      columns: ["Source", "What it decided"],
      rows: [
        ["Ryan & Pintrich 1997 · Hofstede", "Anonymous asking, 'wondered the same', teachers as people"],
        ["Norman 2004, Emotional Design", "Visceral look, behavioural feedback, reflective Journey"],
        ["Walter 2011, Designing for Emotion", "Reliability before delight"],
        ["Lieberman et al. 2007", "The four-word mood check-in"],
        ["Bar & Neta 2006 · baby schema", "Round shapes and soft mascots"],
        ["Buell & Norton 2011", "Seen / Writing tracker"],
        ["Raskin 2000, The Humane Interface", "Undo over confirmation"],
        ["Weiser & Brown 1995 · Deci & Ryan", "A dot not a count; no streaks"],
        ["Nielsen · Shneiderman · Norman · Mandel", "The rules, applied and evaluated"],
        ["W3C WCAG 2.2 · GOV.UK accessibility", "Undo timing, target size, colour plus shape, list before map"],
      ],
    },
    scene: { tab: "home" },
    elements: ["emotion-levels"],
  },
  {
    id: "process",
    part: "design",
    section: "Process",
    title: "Thank you",
    bullets: [
      "Eight feedback rounds, each changed on the real screens",
      "A heuristic evaluation, fixed and re-tested",
      "260+ automated tests that use the app by role and name, like a user",
      "Questions? Try the app on the right",
    ],
    scene: { tab: "home" },
  },
];
