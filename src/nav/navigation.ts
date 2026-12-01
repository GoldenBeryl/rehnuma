import type { LevelId } from "../data";
import type { AnswerStatus } from "../feed/feed";

/** The five bottom-nav tabs. Ask opens a sheet; the other four are screens. */
export type TabId = "home" | "ask" | "discover" | "journey" | "profile";
export type ScreenTabId = Exclude<TabId, "ask">;

/** A screen pushed on top of the current tab, closed with Back. */
export type Overlay =
  | { screen: "question"; questionId: string }
  | { screen: "map" }
  /** Teacher side (prototype): a verified teacher answering one question. */
  | { screen: "answer"; questionId: string; teacherId: string }
  /** Everything that happened to the student's questions, plus reminders. */
  | { screen: "notifications" }
  /** Every question the student asked, with its answer and reactions. */
  | { screen: "myQuestions" };

/** What the Campus Map should show selected. All optional: an empty map is north-up, nothing chosen. */
export interface MapSelection {
  blockId: string | null;
  floor: number | null;
  roomId: string | null;
}

export interface NavState {
  tab: ScreenTabId;
  askOpen: boolean;
  /** Discover's level filter chip; null means "All". */
  discoverLevel: LevelId | null;
  /** Discover's Answered / Unanswered chip; null means either. */
  discoverStatus: AnswerStatus | null;
  /** Set when a link asked Discover to open scrolled to a section (e.g. Home's "See all"). */
  discoverAnchor: "feed" | null;
  map: MapSelection;
  /** Overlays on top of the tab, last is visible. Changing tab clears it. */
  stack: Overlay[];
}

export type NavAction =
  | { type: "selectTab"; tab: ScreenTabId }
  | { type: "openAsk" }
  | { type: "closeAsk" }
  /** Deep link: open Discover, optionally filtered to a level (null clears the filter). */
  | { type: "openDiscover"; level?: LevelId | null; anchor?: "feed" }
  /** Discover has scrolled to the anchor it was asked for; a later link can ask again. */
  | { type: "discoverAnchorReached" }
  | { type: "setDiscoverLevel"; level: LevelId | null }
  | { type: "setDiscoverStatus"; status: AnswerStatus | null }
  /** Deep link: open the Campus Map with a place selected (or nothing, for a plain open). */
  | { type: "openMap"; select?: Partial<MapSelection> }
  | { type: "selectOnMap"; select: Partial<MapSelection> }
  | { type: "openQuestion"; questionId: string }
  /** Teacher side (prototype): open the answer screen for a question, as that teacher. */
  | { type: "openAnswer"; questionId: string; teacherId: string }
  | { type: "openNotifications" }
  | { type: "openMyQuestions" }
  | { type: "back" };

const emptyMap: MapSelection = { blockId: null, floor: null, roomId: null };

export const initialNavState: NavState = {
  tab: "home",
  askOpen: false,
  discoverLevel: null,
  discoverStatus: null,
  discoverAnchor: null,
  map: emptyMap,
  stack: [],
};

export function navReducer(state: NavState, action: NavAction): NavState {
  switch (action.type) {
    case "selectTab":
      return { ...state, tab: action.tab, askOpen: false, stack: [], discoverAnchor: null };
    case "openAsk":
      return { ...state, askOpen: true };
    case "closeAsk":
      return { ...state, askOpen: false };
    case "openDiscover":
      return {
        ...state,
        tab: "discover",
        askOpen: false,
        stack: [],
        discoverLevel: action.level === undefined ? state.discoverLevel : action.level,
        discoverAnchor: action.anchor ?? null,
      };
    case "discoverAnchorReached":
      return { ...state, discoverAnchor: null };
    case "setDiscoverLevel":
      return { ...state, discoverLevel: action.level };
    case "setDiscoverStatus":
      return { ...state, discoverStatus: action.status };
    case "openMap":
      return {
        ...state,
        askOpen: false,
        map: { ...emptyMap, ...action.select },
        stack: [...state.stack.filter((o) => o.screen !== "map"), { screen: "map" }],
      };
    case "selectOnMap":
      return { ...state, map: { ...state.map, ...action.select } };
    case "openQuestion":
      return { ...state, askOpen: false, stack: [...state.stack, { screen: "question", questionId: action.questionId }] };
    case "openAnswer":
      return {
        ...state,
        askOpen: false,
        stack: [...state.stack, { screen: "answer", questionId: action.questionId, teacherId: action.teacherId }],
      };
    case "openNotifications":
      return { ...state, askOpen: false, stack: [...state.stack.filter((o) => o.screen !== "notifications"), { screen: "notifications" }] };
    case "openMyQuestions":
      return { ...state, askOpen: false, stack: [...state.stack.filter((o) => o.screen !== "myQuestions"), { screen: "myQuestions" }] };
    case "back":
      return { ...state, stack: state.stack.slice(0, -1) };
  }
}

/** The overlay currently on screen, if any. */
export const topOverlay = (state: NavState): Overlay | undefined => state.stack[state.stack.length - 1];
