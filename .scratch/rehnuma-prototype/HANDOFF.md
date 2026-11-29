# Handoff: Rehnuma prototype (as of 2026-11-29)

Read `CLAUDE.md` (code map + conventions) and `spec.md` in this folder first.

## State
- `main` holds the working prototype: Home (mood card with roaming mascot, Up next, Your circles, For you, Campus peek), Discover (search, featured carousel, browse by level, teachers, feed), Campus Map (tilted 3D map, floor sheets, room search, "you are here" + compass), Ask sheet, question detail, Journey/Profile stubs. 162 tests pass.
- Published private artifact: https://claude.ai/artifact/2imyiBwcCXh6fdaSFYZHPw
  Republish: `npm run build:artifact`, then publish `artifact/index.html` to that URL.
- Dev server: `npm run dev` (launch config "rehnuma", port 5173).

## Round 1 (done, merged)
"Tomorrow" as plain text; no Qur'an quotes (Iqbal/Ghalib/Faiz/Seneca/Curie/Turing/Lovelace/Keller…); roaming mood-card mascot; +/× pattern token `--pattern` replacing the jaali lattice.

## Round 2 (done, merged 2026-11-29)
"Too blocky; make it emotionally intelligent and human" + emoji + rubric gaps.
- 2a (people, emoji, dialogs): Ask details + emoji picker; answer reactions (🙏 💡 😅 ❤️); teachers as people (tinted avatar, office hours with a map-linked room, reply time, note, sign-off, Send thanks, teacher sheet from Discover); "N students in 4B wondered the same"; Posting spinner, Undo toast, Discard alertdialog, More → Report dialog; first-question celebration.
- 2b (softness and personality): softer radii, warm neutrals, springy easing, staggered Home entrance, wave dividers, peeking mascot on the Campus card, SpeechBubble + mascot expressions, Done-for-today card, "Your question got an answer" banner, sticker / hand underline / doodle arrow, skeleton loading.
- Fixes found in the browser: `Dialog` portals into `.app` (it was trapped inside the More button's box); the Ask switch's touch target no longer scrolls the sheet sideways.
- 162 tests pass. Artifact republished (version 2).
- Checking the artifact build locally: launch config "rehnuma-artifact" serves `artifact/` on port 5180 with a UTF-8 header (the build strips `<meta charset>` for the artifact host).

## Round 3 (in progress): cards felt disjointed
User: the floating cards feel "out of the way" and disjointed. Built a layout switcher beside the phone (keys 1–3) to compare:
- Paper sheet (default): violet header on Home, one paper sheet with a grabber rising over it; lists are rows with hairlines; tints instead of white-on-white boxes.
- Tinted groups: Home in three soft blocks (Today, Your people, Campus), no shadows; elsewhere lists are one white panel.
- Cards: round 2 as it was.
Next: user picks one; then drop the switcher and fold the winner into the base CSS.

## Conventions worth remembering
- Lime only for active tab, Post, selected states. Text on violet is ink, never white.
- All colours in `src/theme/tokens.css`. Reduced motion respected everywhere.
- Tests assert through roles/accessible names; fixed clock via `renderApp`.
- Subagents can't use the harness worktree (it points at the home-dir repo); clone the repo into the scratchpad, branch, push back.
