# Rehnuma

Mobile-first student guidance and forum app prototype for FAST University, Lahore (HCI course project).

## Agent skills

### Issue tracker

Local markdown: specs and tickets live under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default triage labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`), recorded as a `Status:` line in each ticket file. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Code map (Vite + React + TypeScript)

`npm run dev` / `npm test` / `npm run build`.

- `src/site/Site.tsx`: the website around the prototype: header with **App** and **Presentation** (hash routes `#app`, `#presentation`). `src/main.tsx` renders `Site`.
- `src/presentation/`: the walkthrough, ordered by the Phase 4 rubric (navigation, typography, colour, layout, screen principles, each screen, dialogs and progress, content, Shneiderman / Norman / Mandel / Nielsen, evaluation findings, accessibility). `slides.ts` is the content (bullets, optional `table`, a `scene` per slide; no speaker script); `Director` (rendered by `App` when given `scene`) moves the live app to it; `Visuals.tsx` (swatches, type, shape, motion, contrast, and `SlideTableView`).
- `src/theme/tokens.css`: every colour (including ink/white alpha steps and the phone-frame colours), font, space, radius, shadow, easing and the background pattern (`--pattern` / `--pattern-size`, small + and × marks; `.bg-pattern` in `global.css` overlays it). Use the variables; text on violet is `--ink`, lime only for active/selected. `src/theme/global.css` ends with the reduced-motion safety net: a deliberate reduce fade needs `!important` to survive it.
- `src/clock/clock.tsx`: read time only via `useNow()` / `useClock()`, never `new Date()`.
- `src/data/`: demo data, one file per concern, re-exported from `src/data/index.ts`.
- `src/nav/navigation.ts`: typed navigation reducer (tab, Ask sheet, Discover level, map selection, overlay stack). Deep links are actions such as `{ type: "openMap", select: { roomId } }`; read and dispatch with `useNav()`.
- `src/screens/home/HomeScreen.tsx`: Home is three tinted groups (Today, Your people, Campus; `--group-*` tokens, `.home-group` in `home.css`). No floating cards: lists are rows on one panel, panels are outlined not shadowed.
- `src/screens/home/sections.tsx` and `src/screens/discover/sections.tsx`: ordered section slots. Add a section by adding its own component file and one entry here.
- `src/shell/Screens.tsx`: tab screens and overlay screens (question detail, map) registries.
- Up next (`src/screens/home/UpNext.tsx`) is a grid of class tiles (day, time, course, room; a tile opens the room on the map) rendered inside `MoodCard` via `belowStage`, straight under the picker: urgency first.
- `src/notifications/`: `deriveNotifications` (answers, seen/writing, replies on your questions, next class) and `NotificationsProvider` (read state; newest 3 start unread). `src/screens/notifications/`: `Bell` (top-right of the mood stage, lime count) and `NotificationsScreen` (overlay, New / Earlier, Mark all as read).
- `src/screens/question/QuestionProgress.tsx`: Sent → Seen → Writing → Answered tracker on your own questions (`aria-current="step"`).
- `src/screens/answer/AnswerScreen.tsx`: teacher side (prototype), overlay `{ screen: "answer", questionId, teacherId }`, opened from Profile → Teacher side. Opening marks Seen, typing marks Writing (`useFeed().markSeen`), posting calls `useFeed().answer`.
- Forms never disable their submit button: pressing it early shows an inline `role="alert"` beside the missing field and focuses it (Ask's Post, Post answer); `data-ready` styles the not-ready look.
- `src/screens/home/mood/`: `MoodCard`, its quiet per-mood `MoodScene` and `MoodMascot` (the mood's circle mascot roaming the violet stage; Web Animations state machine on timers, no per-frame React renders; rests under reduced motion).
- `src/motion/`: shared-element moves (`viewTransition.ts`: question card ↔ question hero via the View Transitions API, skipped under reduced motion) and `motion.css` (view-transition timing, compact title bars). `src/hooks/useScrolledPast.ts` drives compact titles.
- `src/search/romanUrdu.ts`: `understandQuery` drops Roman Urdu filler ("kahan hai") and maps everyday words (canteen → cafe) before any search; `searchCampus` and Discover search use it.
- `src/intro/` (first-run intro + `useIntro`), `src/connectivity/` (online state, offline banner, status-bar offline switch), `src/feed/privacy.ts` (identifying details in anonymous posts), `src/search/recent.ts` (recent searches).
- `src/settings/` (text size, reduce motion, prefs → `data-text` / `data-motion` on <html>); Journey and Profile screens in `src/screens/journey/` and `src/screens/profile/`. Profile → See all your questions opens `MyQuestionsScreen` (overlay `{ screen: "myQuestions" }`): each question with its answer, reactions and "wondered the same". Accessibility tests: `src/test/a11y.test.tsx` (axe) and `src/test/contrast.test.ts`.
- `src/components/`: shared `Mascot` (bob, shadow, tap squash; still under reduced motion), `Sheet` (tap outside is a pointer-only Dismiss button) and `Tilt`. `src/hooks/usePrefersReducedMotion.ts` for JS-driven motion.
- `src/campus/geometry.ts`: the campus as data (blocks, floors, rooms, landmarks, map units = metres), `searchCampus`, `findRoomById`, `directionToBlock`. `src/campus/mapLink.ts` turns a match or room id into a map selection.
- `src/screens/map/`: `MapScreen` (search, floor sheet, compass, you-are-here), `CampusMap` (tilted plane, pan/zoom via `usePanZoom`; passes its scale to children), `BlockSheet`, `Compass` + `useDeviceHeading`, `YouAreHere`.
- `src/screens/home/campus-peek/`: Home's still mini-map and Find-a-room box.
- `src/feed/`: `FeedProvider` / `useFeed()` (session feed; `post` puts a question on top) and pure helpers in `feed.ts` (filter, For you, newest first).
- `src/screens/ask/AskSheet.tsx`: the Ask tab's sheet; posting adds to the feed and shows a "Posted to" toast.
- `src/screens/discover/search.ts` + `SearchSection.tsx`: Discover's search over questions, teachers and places. All search boxes normalise with `normaliseQuery` from `src/search/normalise.ts`.
- Tests: app-level, via `renderApp({ now })` in `src/test/renderApp.tsx`; query by role and accessible name.
