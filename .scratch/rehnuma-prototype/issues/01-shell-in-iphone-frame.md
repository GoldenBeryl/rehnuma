# 01: Shell in the iPhone frame

**What to build:** Opening the website shows Rehnuma inside an iPhone cut-out (rounded frame, dynamic island, status bar with the time from the app clock, home indicator), centred on a pale violet page. Inside it, a bottom nav of Home · Ask · Discover · Journey · Profile, all the same size and flat, with lime marking the active tab. Home shows a placeholder greeting ("Salam, Abdullah") ready for later sections. Journey and Profile show a friendly "Coming soon" screen with a waving mascot. Ask shows a placeholder sheet that later tickets replace. This ticket also sets up everything later tickets share: Vite + React + TypeScript, the design tokens (violet `#AB9DFF`, ink `#1C1450`, lime `#E3FC87`, background `#F5F3FF`, label tints), fonts (Fraunces, Inter, Noto Nastaliq Urdu), the jaali texture, a reusable mascot component using the cut-out PNGs already in `assets/mascots/` (Sage, Spark, Sprout, Buddy, with the idle bob, shrinking shadow and tap squash, all off under reduced motion), the injectable app clock, the demo data module for Abdullah, the navigation state, and the test setup (Vitest + React Testing Library) rendering the whole app with a fixed clock.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] `npm run dev` shows the app inside the iPhone frame on a desktop-width window; at phone width the frame drops and the app fills the screen
- [ ] All five tabs are reachable; the active tab is marked and announced to screen readers
- [ ] Journey and Profile show "Coming soon" with a mascot
- [ ] Tokens and fonts live in one place; text on violet uses ink, never white
- [ ] Mascot component bobs, squashes on tap and is still under reduced motion
- [ ] An app-level test renders the app with a fixed clock and passes via `npm test`
- [ ] `npm run build` produces a static build
