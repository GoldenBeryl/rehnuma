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

## Round 3 (done): cards felt disjointed
User compared Paper sheet / Tinted groups / Cards with a temporary switcher and chose **Tinted groups**. It is now the only look; the switcher is removed.
- Home: three tinted groups (Today opens on the violet mood stage; Your people; Campus). `--group-*` tokens, `.home-group` in `home.css`.
- Everywhere: no floating shadows. Question lists are one white panel of hairline rows (transparent inside a Home group); `.card`, search and teacher tiles are outlined, not lifted. Wave dividers removed.

## Round 4 (done, merged 2026-11-29)
- Waiting with company: "Seen by …", "… is writing an answer" (seed `activity` on questions); your own question can be nudged once after 24h. Edit / Take back your own unanswered question from More.
- Mood picker is four words in the display serif with a lime highlighter stroke (no pills). Three Overwhelmed days in a row (seed history + today) shows a dismissible note with Dr. Sana's office hours.
- Jumu'ah break in Up next on Fridays. Roman Urdu search and a time-of-day greeting (Subah / Salam / Shaam / Shab bakhair).
- Ask: "Already asked?" suggestions (draft kept when you peek), a one-time details tip.
- Shared-element card → question hero; Discover's large title shrinks into a compact bar; question top bar frosts on scroll and shows the title; pull to refresh on Home; paper grain on Home's groups.

## Round 4 follow-ups
- Grain moved off the tinted groups (it dimmed them) onto the page background only (`--grain` on `.phone__screen`).
- Mood words back in Inter (upright), keeping the highlighter. Circles' level names are plain text, not pills.
- Tapping a tab (not Ask) sends a random mascot to lean on the nav bar beside it for 1.7s (`src/shell/NavLean.tsx`).

## Round 5 (done, merged 2026-11-29): heuristics
- Mood picker: the four mascots act out their moods (Sprout calm, Spark happy hop, Buddy curious tilt + "?", Sage droop), lime halo on the pick; the picked one says the line; they doze at night. The roaming mood mascot is gone (it duplicated a picker mascot).
- H10 help: first-run intro (3 screens, `src/intro/`, shown once per device; "How Rehnuma works" on Profile reopens it); Ask's "Help me choose" (Sage asks two questions, picks the level).
- H9 errors: offline banner, questions asked offline saved as "Not sent yet" and sent on reconnect, Retry; the status bar's Wi-Fi icon simulates offline (`src/connectivity/`).
- H5 prevention: privacy guard on anonymous posts (roll number, phone, email, own name → "This might identify you"), character counter near the limit.
- H1 status: dot on the Home tab for an unread answer from the last two days.
- H6 recognition: the chosen level's description shows under the level picker.
- H7 efficiency: recent searches in Discover and the map.
- Tests pass `intro: false` by default (renderApp); 209 tests.

## Round 6 (done, merged 2026-11-29)
- Journey (`src/screens/journey/`): the week's moods (seed + stored history), what you've shared, your questions. No streaks.
- Profile (`src/screens/profile/`): circles, Text size (root font scale), Reduce motion (app-level safety net, `data-motion` on <html>), notification prefs (prototype only), help + Dr. Sana's hours, Delete all my questions. Settings in `src/settings/`.
- Accessibility: `src/test/a11y.test.tsx` (axe-core on every screen and overlay, contrast disabled there) and `src/test/contrast.test.ts` (WCAG ratios from tokens). Intro traps focus; Text size takes arrow keys. 241 tests.

## Presentation (done, merged 2026-11-29)
- Site header with App / Presentation. Presentation: 16 slides beside the live app; each slide's `scene` drives the phone (tab, question, map, Ask, offline). ← / → / dots to move, S for the script, "Full script" (#script) prints.
- Script also in `docs/presentation-script.md` (about 12 minutes read aloud), generated from `src/presentation/slides.ts` with esbuild + node.

## Round 7 (rubric gaps, 2026-11-29)
- Up next is a grid of tiles (day, time, course, room) right under the mood picker (urgency first; was below the quote and support note).
- Your own question: Sent → Seen → Writing → Answered tracker (`QuestionProgress`).
- Notifications: bell top-right on the mood stage (lime count), overlay screen with New / Earlier, Mark all as read; derived from the feed + next class.
- Teacher side (prototype): Profile → Teacher side → "Answer this question" as Ms. Mahnoor on the student's own CS-12 question; Seen/Writing/Answered flow through to the student's tracker and the bell. New slide 11.
- Post (Ask) and Post answer are never disabled: pressing early shows what's missing beside the field and focuses it; footer says "Next: …".
- 257 tests.
- Presentation rewritten to the rubric's order (25 slides): navigation paths, typography, colour, layout, five screen principles, motion, one slide per screen, dialogs / message boxes, progress indicators, content, Shneiderman, Norman, Mandel, Nielsen, evaluation findings (severity 0–4), accessibility. Speaker script, `#script` view and `docs/presentation-script.md` removed.

## Conventions worth remembering
- Lime only for active tab, Post, selected states. Text on violet is ink, never white.
- All colours in `src/theme/tokens.css`. Reduced motion respected everywhere.
- Tests assert through roles/accessible names; fixed clock via `renderApp`.
- Subagents can't use the harness worktree (it points at the home-dir repo); clone the repo into the scratchpad, branch, push back.
