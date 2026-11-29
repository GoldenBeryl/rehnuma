# Handoff: Rehnuma prototype (as of 2026-11-29)

Read `CLAUDE.md` (code map + conventions) and `spec.md` in this folder first.

## State
- `main` holds the working prototype: Home (mood card with roaming mascot, Up next, Your circles, For you, Campus peek), Discover (search, featured carousel, browse by level, teachers, feed), Campus Map (tilted 3D map, floor sheets, room search, "you are here" + compass), Ask sheet, question detail, Journey/Profile stubs. 131 tests pass.
- Published private artifact: https://claude.ai/artifact/2imyiBwcCXh6fdaSFYZHPw
  Republish: `npm run build:artifact`, then publish `artifact/index.html` to that URL.
- Dev server: `npm run dev` (launch config "rehnuma", port 5173).

## Round 1 (done, merged)
"Tomorrow" as plain text; no Qur'an quotes (Iqbal/Ghalib/Faiz/Seneca/Curie/Turing/Lovelace/Keller…); roaming mood-card mascot; +/× pattern token `--pattern` replacing the jaali lattice.

## Round 2 (in progress — paused at usage limit, WIP pushed, NOT merged)
Goal from the user: "too blocky; make it emotionally intelligent and human" + emoji + rubric gaps. Do these one at a time to save usage.

- Branch `feedback/round-2a` (WIP, may not build): people, emoji, dialogs
  1. Ask: optional "Add details" body + curated emoji picker (~40 emoji, tabs) for title and body.
  2. Emoji reactions on answers, fixed set: 🙏 helped · 💡 learned · 😅 same here · ❤️ thanks, with counts, toggle.
  3. Teachers as people: initials avatar, friendly name, office hours + room (room opens the map), "usually replies within a day", personal note; answer sign-off; "Send thanks" button; teacher tiles open a small teacher sheet.
  4. "11 students in 4B wondered the same" line on question detail.
  5. Rubric: "Posting…" spinner; Undo on "Posted" toast; "Discard your question?" alertdialog; Report dialog (reasons + note) via a More menu.
  6. First-question celebration (mascot hop, warmer toast).
- Branch `feedback/round-2b` (WIP, may not build): softness and personality
  1. Softer radius scale, wave dividers between Home sections, mascots peeking over card edges, warmer off-white neutrals, springy easing, staggered section entrance (off under reduced motion).
  2. SpeechBubble (handwritten font for bubble text only) + mascot expressions via motion (happy hop, nod, sleepy "z" 23:00–05:00, sad droop on empty/not-found). Bigger mood-card mascot (~56–64px).
  3. Warm "Done for today" card; "Your question got an answer" banner on Home.
  4. Rare hand-made touches: tilted sticker labels, hand-drawn underline, doodle arrow to "Find a room".
  5. Rubric: skeleton loading on Discover feed and For you (aria-busy).

Finish each branch (TDD, `npm test`, `npx tsc -b`, `npm run build`), merge into main (2A and 2B touch different files; resolve small conflicts keeping both), check in the browser inside the iPhone frame, then republish the artifact.

## Conventions worth remembering
- Lime only for active tab, Post, selected states. Text on violet is ink, never white.
- All colours in `src/theme/tokens.css`. Reduced motion respected everywhere.
- Tests assert through roles/accessible names; fixed clock via `renderApp`.
- Subagents can't use the harness worktree (it points at the home-dir repo); clone the repo into the scratchpad, branch, push back.
