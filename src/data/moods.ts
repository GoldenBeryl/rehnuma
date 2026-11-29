import type { LevelId } from "./levels";

/**
 * Moods for Home's mood card, their daily quotes and a gentle suggestion each.
 * Rename a mood by changing its `name`; the id is what's stored.
 */
export type MoodId = "calm" | "motivated" | "curious" | "overwhelmed";

export interface Mood {
  id: MoodId;
  name: string;
}

export const moods: readonly Mood[] = [
  { id: "calm", name: "Calm" },
  { id: "motivated", name: "Motivated" },
  { id: "curious", name: "Curious" },
  { id: "overwhelmed", name: "Overwhelmed" },
];

/**
 * The demo student's last few check-ins, counted back from today. Two heavy
 * days, so picking Overwhelmed today shows the gentle safety net. A real pick
 * for a day (kept in storage) replaces the seed for that day.
 */
export const seedMoodHistory: readonly { daysAgo: number; mood: MoodId }[] = [
  { daysAgo: 1, mood: "overwhelmed" },
  { daysAgo: 2, mood: "overwhelmed" },
  { daysAgo: 3, mood: "calm" },
];

export interface Quote {
  /** English text: the quote itself, or a translation when `urdu` is set. */
  text: string;
  /** Original Urdu, shown in Nastaliq above the English. */
  urdu?: string;
  author: string;
  /** Book, speech or verse reference, when known for certain. */
  source?: string;
}

export interface MoodSuggestion {
  text: string;
  level: LevelId;
}

/**
 * Hand-picked, real and correctly attributed. Urdu translations are our own
 * plain renderings. When unsure of a line's wording or source, leave it out.
 */
export const quotesByMood: Record<MoodId, readonly Quote[]> = {
  calm: [
    {
      text: "We suffer more often in imagination than in reality.",
      author: "Seneca",
      source: "Letters to Lucilius, 13",
    },
    {
      text: "Nothing in life is to be feared, it is only to be understood.",
      author: "Marie Curie",
    },
    {
      urdu: "اپنے من میں ڈوب کر پا جا سراغِ زندگی\nتو اگر میرا نہیں بنتا نہ بن، اپنا تو بن",
      text: "Dive deep into your own heart and find the trace of life. If you won't be mine, at least be your own.",
      author: "Allama Iqbal",
    },
    {
      text: "Rest is not idleness.",
      author: "John Lubbock",
      source: "The Use of Life",
    },
  ],
  motivated: [
    {
      urdu: "خودی کو کر بلند اتنا کہ ہر تقدیر سے پہلے\nخدا بندے سے خود پوچھے بتا تیری رضا کیا ہے",
      text: "Raise your self so high that before every decree of fate, God Himself asks you: tell me, what is your wish?",
      author: "Allama Iqbal",
      source: "Bal-e-Jibril",
    },
    {
      urdu: "تو شاہیں ہے پرواز ہے کام تیرا\nترے سامنے آسماں اور بھی ہیں",
      text: "You are a falcon; flight is your calling. Still more skies lie ahead of you.",
      author: "Allama Iqbal",
      source: "Bal-e-Jibril",
    },
    {
      urdu: "عمل سے زندگی بنتی ہے جنت بھی جہنم بھی\nیہ خاکی اپنی فطرت میں نہ نوری ہے نہ ناری ہے",
      text: "It is action that makes life a heaven or a hell. This creature of clay is, by nature, neither of light nor of fire.",
      author: "Allama Iqbal",
      source: "Bang-e-Dara",
    },
    {
      urdu: "یقیں محکم، عمل پیہم، محبت فاتحِ عالم\nجہادِ زندگانی میں ہیں یہ مردوں کی شمشیریں",
      text: "Firm faith, constant effort, a love that wins the world: in life's struggle, these are the swords of the brave.",
      author: "Allama Iqbal",
      source: "Bang-e-Dara",
    },
    {
      urdu: "افراد کے ہاتھوں میں ہے اقوام کی تقدیر\nہر فرد ہے ملت کے مقدر کا ستارا",
      text: "The fate of nations lies in the hands of individuals. Every person is a star of the nation's destiny.",
      author: "Allama Iqbal",
    },
    {
      text: "One child, one teacher, one book and one pen can change the world.",
      author: "Malala Yousafzai",
      source: "UN Youth Assembly, 2013",
    },
    {
      text: "Education is the passport to the future, for tomorrow belongs to those who prepare for it today.",
      author: "Malcolm X",
    },
    {
      text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
      author: "Will Durant",
      source: "The Story of Philosophy",
    },
  ],
  curious: [
    {
      text: "We can only see a short distance ahead, but we can see plenty there that needs to be done.",
      author: "Alan Turing",
      source: "Computing Machinery and Intelligence, 1950",
    },
    {
      text: "The Analytical Engine weaves algebraical patterns just as the Jacquard loom weaves flowers and leaves.",
      author: "Ada Lovelace",
      source: "Notes on the Analytical Engine, 1843",
    },
    {
      urdu: "ستاروں سے آگے جہاں اور بھی ہیں\nابھی عشق کے امتحاں اور بھی ہیں",
      text: "Beyond the stars there are other worlds still. Love has more trials yet to face.",
      author: "Allama Iqbal",
      source: "Bal-e-Jibril",
    },
    {
      urdu: "زندگی ہو مری پروانے کی صورت یا رب\nعلم کی شمع سے ہو مجھ کو محبت یا رب",
      text: "May my life be like the moth's, O Lord. May I love the candle of knowledge, O Lord.",
      author: "Allama Iqbal",
      source: "Bang-e-Dara",
    },
    {
      text: "The important thing is not to stop questioning. Curiosity has its own reason for existing.",
      author: "Albert Einstein",
      source: "LIFE magazine, 1955",
    },
    {
      text: "I have no special talents. I am only passionately curious.",
      author: "Albert Einstein",
      source: "Letter to Carl Seelig, 1952",
    },
    {
      text: "Imagination is more important than knowledge.",
      author: "Albert Einstein",
      source: "The Saturday Evening Post, 1929",
    },
    {
      text: "Science is a way of thinking much more than it is a body of knowledge.",
      author: "Carl Sagan",
    },
  ],
  overwhelmed: [
    {
      urdu: "رنج سے خوگر ہوا انساں تو مٹ جاتا ہے رنج\nمشکلیں مجھ پر پڑیں اتنی کہ آساں ہو گئیں",
      text: "When we grow used to sorrow, sorrow fades away. So many hardships fell on me that they became easy.",
      author: "Mirza Ghalib",
      source: "Diwan-e-Ghalib",
    },
    {
      text: "Although the world is full of suffering, it is also full of the overcoming of it.",
      author: "Helen Keller",
      source: "Optimism, 1903",
    },
    {
      urdu: "دلِ ناامید تو نہیں، ناکام ہی تو ہے\nلمبی ہے غم کی شام مگر شام ہی تو ہے",
      text: "The heart hasn't lost hope, it has only failed for now. The evening of sorrow is long, but it is only an evening.",
      author: "Faiz Ahmed Faiz",
      source: "Dast-e-Saba",
    },
    {
      urdu: "نہیں ہے ناامید اقبالؔ اپنی کشتِ ویراں سے\nذرا نم ہو تو یہ مٹی بہت زرخیز ہے ساقی",
      text: "Iqbal does not despair of his barren field. With a little moisture, this soil is very fertile.",
      author: "Allama Iqbal",
      source: "Bal-e-Jibril",
    },
    {
      text: "I'm not afraid of storms, for I'm learning how to sail my ship.",
      author: "Louisa May Alcott",
      source: "Little Women",
    },
    {
      text: "Hope is the thing with feathers that perches in the soul.",
      author: "Emily Dickinson",
    },
    {
      text: "Almost everything will work again if you unplug it for a few minutes, including you.",
      author: "Anne Lamott",
      source: "TED, 2017",
    },
  ],
};

export const moodSuggestions: Record<MoodId, MoodSuggestion> = {
  calm: { text: "Sprout and your Class circle have this week's answers.", level: "class" },
  motivated: { text: "Spark and the Panel have exam and syllabus tips.", level: "panel" },
  curious: { text: "Buddy and your Room circle are swapping ideas.", level: "room" },
  overwhelmed: { text: "Sage and the Advisory team can help with workload.", level: "advisory" },
};
