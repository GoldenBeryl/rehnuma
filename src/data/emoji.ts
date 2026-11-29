/**
 * The Ask sheet's small, hand-picked emoji set: native emoji a student might
 * actually reach for, in four groups. Each has a plain name for screen readers.
 */
export interface EmojiChoice {
  char: string;
  name: string;
}

export interface EmojiGroup {
  id: "feelings" | "study" | "campus" | "celebrate";
  label: string;
  emoji: readonly EmojiChoice[];
}

const e = (char: string, name: string): EmojiChoice => ({ char, name });

export const emojiGroups: readonly EmojiGroup[] = [
  {
    id: "feelings",
    label: "Feelings",
    emoji: [
      e("😊", "Smiling"),
      e("😅", "Sweat smile"),
      e("😬", "Grimacing"),
      e("🥲", "Smiling through it"),
      e("🤔", "Thinking"),
      e("😌", "Relieved"),
      e("🙃", "Upside-down face"),
      e("😴", "Sleepy"),
      e("🫠", "Melting"),
      e("😵‍💫", "Dizzy"),
      e("😭", "Crying"),
      e("🥹", "Holding back tears"),
    ],
  },
  {
    id: "study",
    label: "Study",
    emoji: [
      e("📚", "Books"),
      e("📝", "Notes"),
      e("💻", "Laptop"),
      e("🧠", "Brain"),
      e("💡", "Idea"),
      e("⏰", "Alarm clock"),
      e("📅", "Calendar"),
      e("✏️", "Pencil"),
      e("🧮", "Abacus"),
      e("🔬", "Microscope"),
      e("📊", "Chart"),
    ],
  },
  {
    id: "campus",
    label: "Campus",
    emoji: [
      e("🏫", "School"),
      e("☕", "Coffee"),
      e("🍵", "Chai"),
      e("🕌", "Masjid"),
      e("🚌", "Bus"),
      e("🏏", "Cricket"),
      e("📍", "Pin"),
      e("🖨️", "Printer"),
      e("🔌", "Plug"),
      e("🌧️", "Rain"),
    ],
  },
  {
    id: "celebrate",
    label: "Celebrate",
    emoji: [
      e("🎉", "Party popper"),
      e("🥳", "Partying face"),
      e("🙌", "Raised hands"),
      e("👏", "Clapping"),
      e("🙏", "Thank you"),
      e("💜", "Purple heart"),
      e("✨", "Sparkles"),
      e("⭐", "Star"),
      e("💪", "Strong"),
      e("🌱", "Growing"),
    ],
  },
];
