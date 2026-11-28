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

- `src/theme/tokens.css`: every colour, font, space, radius, shadow and easing. Use the variables; text on violet is `--ink`, lime only for active/selected.
- `src/clock/clock.tsx`: read time only via `useNow()` / `useClock()`, never `new Date()`.
- `src/data/`: demo data, one file per concern, re-exported from `src/data/index.ts`.
- `src/nav/navigation.ts`: typed navigation reducer (tab, Ask sheet, Discover level, map selection, overlay stack). Deep links are actions such as `{ type: "openMap", select: { roomId } }`; read and dispatch with `useNav()`.
- `src/screens/home/sections.tsx` and `src/screens/discover/sections.tsx`: ordered section slots. Add a section by adding its own component file and one entry here.
- `src/shell/Screens.tsx`: tab screens and overlay screens (question detail, map) registries.
- `src/components/`: shared `Mascot` (bob, shadow, tap squash; still under reduced motion) and `Sheet`.
- Tests: app-level, via `renderApp({ now })` in `src/test/renderApp.tsx`; query by role and accessible name.
