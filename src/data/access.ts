/**
 * Getting around campus without stairs: per block, as a list (screen readers
 * can't use a map). Prototype data, phrased the way a facilities office would
 * keep it. Every entry says when it was last checked, because out-of-date
 * access info is worse than none.
 */

export type LiftState = "working" | "out" | "none";

export interface BlockAccess {
  blockId: "A" | "B" | "C" | "D" | "E" | "F";
  /** How to get in without steps. */
  stepFree: string | null;
  lift: { state: LiftState; floors?: string; note?: string };
  /** Floor of the accessible washroom, in words. */
  washroom: string | null;
  quietRoom: string | null;
  /** How many days ago someone last checked this block (relative, so the demo never goes stale by itself). */
  checkedDaysAgo: number;
}

export const blockAccess: readonly BlockAccess[] = [
  {
    blockId: "A",
    stepFree: "Ramp at the main door, facing the Highway",
    lift: { state: "none", note: "Everything students need is on the ground floor (Student Affairs, Registrar, Accounts)" },
    washroom: "Ground floor, next to Student Affairs",
    quietRoom: null,
    checkedDaysAgo: 3,
  },
  {
    blockId: "B",
    stepFree: "Side entrance by the lawn (the front has three steps)",
    lift: { state: "working", floors: "Ground to 2nd" },
    washroom: "Ground floor, east corridor",
    quietRoom: "B-204, open 9–5 for prayer, rest or a calm minute",
    checkedDaysAgo: 2,
  },
  {
    blockId: "C",
    stepFree: "Ramp at the main door",
    lift: { state: "out", floors: "Ground to 3rd", note: "Out of order since yesterday. Facilities expect it back within three days. Labs on upper floors can move your class: ask your teacher." },
    washroom: "Ground floor",
    quietRoom: null,
    checkedDaysAgo: 1,
  },
  {
    blockId: "D",
    stepFree: "Level entrance from the lawn side",
    lift: { state: "working", floors: "Basement to 2nd" },
    washroom: "1st floor, by the lift",
    quietRoom: null,
    checkedDaysAgo: 5,
  },
  {
    blockId: "E",
    stepFree: null,
    lift: { state: "none" },
    washroom: null,
    quietRoom: null,
    checkedDaysAgo: 24,
  },
  {
    blockId: "F",
    stepFree: "Ramp at the back, from the car parking",
    lift: { state: "working", floors: "Ground to 2nd" },
    washroom: "Ground floor",
    quietRoom: "Library reading room (F, 1st floor): silent, with a few desks by the window",
    checkedDaysAgo: 4,
  },
];

/** Who to talk to about any of this. */
export const accessOffice = {
  name: "Student Affairs",
  roomId: "Student Affairs",
  hours: "Mon–Fri 9–4",
  does: "Exam arrangements (extra time, a separate room), a note-taker, moving a class to a reachable room, and anything on this page that's wrong.",
};

export const accessIssues = ["Lift not working", "Ramp or entrance blocked", "Accessible washroom locked or out of order", "Something else"] as const;
