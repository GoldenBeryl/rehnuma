# Spec: Rehnuma prototype — Home, Discover, Campus Map

Status: done

## Problem Statement

FAST Lahore students don't have one calm place to get trustworthy guidance. Questions go into WhatsApp groups and corridor conversations. Answers from teachers are scattered and hard to find later. New students also struggle to find rooms like "CS-12" across Blocks A–F. Anxious students often don't ask at all.

For the HCI course, the team needs a **working, shareable prototype** of Rehnuma, not static frames. Figma's monthly limit has run out. The prototype must show the Home, Discover and Campus Map screens working end to end, with careful light motion and proper UX and accessibility. It must not feel bland or cluttered (earlier rounds were rejected for both).

## Solution

A mobile-first web app, shown inside an iPhone frame on desktop and full-screen on a phone. It's published as a private claude.ai artifact so the link lasts.

- **Home** is a calm dashboard with five sections:
  - a compact **mood card** where the student says how today feels, and the animation, daily quote and a gentle suggestion respond
  - **Up next**, the next classes with their rooms
  - **Your circles**, the four levels shown as their mascots
  - **For you**, three answered questions
  - **Campus peek**, a small tilted map with room search
- **Discover** uses the Feature / Search / Browse pattern: search, a featured carousel, browse by level, verified teachers, and the full filterable feed.
- **Campus Map** is a tilted, raised 3D drawing of FAST Lahore. Students can drag and zoom, tap a block to see its floors and rooms, and search for a room. A made-up "you are here" dot and a compass point toward the chosen place, giving rough distance and direction.
- **Ask** is a normal tab that opens a sheet. Posting adds the question to the feed. Questions open a shared detail screen. Journey and Profile are friendly "Coming soon" screens.

## User Stories

### Shell and navigation
1. As a student, I want a bottom nav of Home · Ask · Discover · Journey · Profile, so that I can reach every area with one tap.
2. As a student, I want all nav tabs the same size and flat, with the active one marked in lime, so that I always know where I am without one tab shouting.
3. As a student, I want Ask to open a sheet over my current screen, so that I don't lose my place when I decide to ask.
4. As a student, I want Journey and Profile to show a friendly "Coming soon" screen with a waving mascot, so that the prototype never looks broken.
5. As a reviewer on desktop, I want the app shown inside an iPhone frame, so that I judge it as a mobile app.
6. As a student on a phone, I want the app to fill the screen with no fake frame, so that it feels native.
7. As a student, I want every tappable thing to be at least 44 px, so that I can hit it easily.
8. As a student with "Reduce motion" turned on, I want all animation to stop or become a simple fade, so that the app is comfortable to use.
9. As a student using a screen reader, I want every control, mascot and map block labelled, so that I can use the app without seeing it.
10. As a student, I want text to meet WCAG AA contrast (dark ink `#1C1450` on violet, never white on violet), so that I can read everything.

### Home: mood card
11. As a student, I want a small "Salam, Abdullah" greeting at the top of a compact card (about 180 px), so that I feel welcomed without a giant banner.
12. As a student, I want to answer "How's today feeling?" with one of four moods (Calm, Motivated, Curious, Overwhelmed), so that the app responds to how I actually am.
13. As a student, I want the card's animation to change with my mood (for example, a slow breathing circle for Overwhelmed, rising sparks for Motivated, a slowly turning star over the drifting background pattern for Calm, floating shapes for Curious), kept quiet behind a playing mascot, so that the card feels alive and personal.
13a. As a student, I want one mascot (my mood's circle mascot, Spark before I pick) to wander, hop and wave in the card without covering the greeting or the moods, and to jump happily when I tap it, so that the card feels playful. Under reduced motion it rests in place.
14. As an overwhelmed student, I want the breathing circle to pace a slow breath in and out, so that I can calm down for a moment.
15. As a student, I want a daily quote matched to my mood, from a hand-picked list of great writers and thinkers (Iqbal, Ghalib, Faiz and others, some in Urdu with English below; no scripture), so that I get a small lift each day.
16. As a student, I want the quote to stay the same all day for a given mood, so that it doesn't feel random.
17. As a student, I want Urdu quotes in Nastaliq script with the English underneath, so that they read naturally.
18. As a student, I want a gentle suggestion that fits my mood (for example "Sage and the Advisory team can help with workload"), linking into the matching level, so that the mood card leads somewhere useful.
19. As a student, I want my mood choice remembered for the rest of the day, so that I don't have to choose again every time I open the app.
20. As a student, I want to change my mood at any time with one tap, so that I can fix a wrong pick.
21. As a student, I want a faint time-of-day tint behind the card (dawn, day, dusk, night), so that it feels in tune with the hour without being a weather app.
22. As a student who hasn't picked a mood yet, I want a calm default state that invites me to choose, so that the card never looks empty.

### Home: Up next
23. As a student, I want to see my next two or three classes with course, time, room and block, so that I know where to go.
24. As a student, I want each class labelled Today, Tomorrow or the weekday name, so that it makes sense at any hour.
25. As a student checking late at night or on a weekend, I want the section to roll forward to the next teaching day, so that it's always useful.
26. As a student with no more classes today, I want a friendly "Done for today" note (for example "Library's open till 9") plus my next class, so that the section still helps.
27. As a student, I want to tap a room name and land on the Campus Map with that room's block and floor highlighted, so that I can find it at once.

### Home: Your circles
28. As a student, I want the four levels shown as mascots in a horizontal row (Sage for Advisory, Spark for Panel, Sprout for Class, Buddy for Room), so that I recognise levels by character, icon and name.
29. As a student, I want tapping a mascot to open Discover filtered to that level, so that I can browse that circle.
30. As a student, I want the mascots to bob gently with a shadow that shrinks as they rise, so that they feel three-dimensional and alive.
31. As a student, I want a mascot to squash playfully when I tap it, so that the tap feels acknowledged.
32. As a student, I want mascots to tilt slightly toward my finger or the phone's tilt, so that they feel like real objects.

### Home: For you
33. As a student, I want three recent answered questions from my classes, so that I see useful answers without searching.
34. As a student, I want a verified-teacher badge on answered questions, so that I can trust the answer.
35. As a student, I want "See all" to open Discover's feed, so that I can keep reading.
36. As a student, I want tapping a question to open its detail screen, so that I can read the full answer.

### Home: Campus peek
37. As a student, I want a small tilted mini-map on Home, so that I'm reminded the map exists.
38. As a student, I want a "Find a room" search on the campus peek that opens the map with my result highlighted, so that I can go straight to a room.

### Discover
39. As a student, I want a search bar at the top that finds questions, teachers and rooms, so that I can look up anything in one place.
40. As a student, I want room results to open the map with that room highlighted, so that search and wayfinding connect.
41. As a student, I want a featured carousel showing a trending or important question, so that I see what matters now.
42. As a student, I want to browse by level using the four mascots as large cards, so that I can explore one circle at a time.
43. As a student, I want a row of verified teachers, so that I know who answers in Rehnuma.
44. As a student, I want the full question feed with filter chips (All, Advisory, Panel, Class, Room, plus Answered and Unanswered), so that I can narrow down what I read.
45. As a student arriving from a mascot tap, I want the matching level chip already selected, so that the filter is obvious and easy to clear.
46. As a student, I want a clear empty state when a filter or search finds nothing, with a prompt to ask instead, so that I'm never stuck.

### Ask
47. As a student, I want the Ask sheet to let me pick a level by mascot, write my question and post it, so that asking is quick.
48. As a shy student, I want an "Ask anonymously" switch that shows a placeholder name when on, so that I can ask without fear.
49. As a student, I want Post disabled until I've chosen a level and written something, so that I can't send an empty question.
50. As a student, I want a brief "Posted to Class" message after posting, and the question shown at the top of the feed as Unanswered, so that I know it went through.
51. As a student, I want to close the Ask sheet by swiping down, tapping outside or a close button, so that leaving is easy.

### Question detail
52. As a student, I want a detail screen showing the question, its level mascot, the verified teacher's answer with a badge, and replies, so that I get the full context.
53. As a student, I want a clear back button that returns me to where I was, so that I don't lose my place.
54. As a student who posted a question, I want its detail screen to say it's waiting for an answer, so that my expectations are set.

### Campus Map
55. As a student, I want a tilted, raised 3D drawing of FAST Lahore with Blocks A–F, the Library, the cafe, masjid, Gates 3 and 5, the cricket ground, futsal, basketball, badminton and parking, so that it matches the campus I know.
56. As a student, I want to drag the map around and pinch or scroll to zoom, so that I can explore it.
57. As a student, I want to tap a block to open a sheet with a tab for each floor and that floor's rooms, so that I can see what's inside.
58. As a student, I want to search for a room (for example "CS-12") and have its block raised or glowing with the right floor selected, so that I can find it in seconds.
59. As a student, I want a pulsing "you are here" dot that starts at Gate 5, so that I have a starting point.
60. As a student, I want to drag the dot to set where I am, so that the direction matches my real position.
61. As a student, I want a compass that shows north when nothing is selected, so that I can orient myself.
62. As a student, I want an arrow from my dot toward the chosen place with "C-Block · ~120 m · north-east", so that I know which way to head without a full walking route.
63. As a student on a phone, I want to tap "Enable compass" to use the live heading, so that the arrow turns as I turn.
64. As a student on a laptop or a phone without a compass, I want the compass to stay north-up with no errors, so that it still works.
65. As a student who says no to the compass permission, I want the map to keep working north-up, so that saying no doesn't break anything.
66. As a student arriving from a room link, I want the map to open already centred on that room and highlighted, so that the hand-off feels seamless.

### Reviewers and the course
67. As a course reviewer, I want the design to visibly follow Nielsen's heuristics, Norman's affordances and mapping, Shneiderman's rules and the Designing Interfaces patterns, so that I can grade the HCI reasoning.
68. As a reviewer, I want a stable link to the prototype, so that I can open it whenever I like.

## Implementation Decisions

- **Stack:** Vite + React + TypeScript, built to static files and published as a private claude.ai artifact. It can also run locally.
- **Visual system:** violet `#AB9DFF` for large blocks, with dark ink `#1C1450` text on it. Lime `#E3FC87` is used only for the active tab, the Post button and selected chips or moods. The page background is pale violet `#F5F3FF`. Pink, light blue and periwinkle appear only on small labels. Rounded pill shapes and a subtle tech pattern (small + and × marks alternating on a grid, ink at about 7% opacity) carry through. Headings are Fraunces, body text is Inter, and Urdu uses Noto Nastaliq Urdu. All of these are design tokens in one place.
- **Mascots:** the four supplied clay renders, cut out of their backgrounds into transparent images. All 3D feel comes from motion: the idle bob with a shrinking shadow, tilt toward the pointer or device, and a squash when tapped. No three.js.
- **Map:** drawn as SVG/DOM blocks on a plane tilted with CSS 3D. Blocks are extruded shapes laid out to match the supplied FAST LHR map. Floors and rooms come from the map legend, and made-up placements are fine.
- **Modules:**
  - **Demo data:** the student Abdullah (BSCS semester 4, section 4B), a weekly timetable using real FAST room names, questions and answers for each level, verified teachers, about 30 quotes tagged by mood (Urdu and English), and mood suggestions.
  - **Campus geometry:** a pure module that holds the campus layout (blocks with map positions and floors, floors with rooms, landmarks, the Gate 5 start point) and exposes:
    - room/block search (forgiving of case and spacing, so "cs12" finds "CS-12") that returns the block and floor
    - the distance and direction from a point to a block, giving an approximate distance in metres, a bearing in degrees and an 8-point compass label

    The map's metres-per-unit scale is set in this module.
  - **Schedule:** a function from the timetable and "now" that returns the next classes, each labelled Today / Tomorrow / weekday, rolling to the next teaching day, plus a "done for today" flag.
  - **Mood and quote:** a function from mood and date that returns the day's quote, chosen consistently by date within that mood's pool, plus the suggestion. The mood is saved in browser storage with the date and ignored on a new day.
  - **Feed store:** in-memory app state for questions. It supports posting (with level and anonymous flag) and filtering by level and by answered or unanswered. Posted questions last only for the session.
  - **Navigation state:** the current tab, Discover's selected filter, the map's selected block, floor and room, and the question detail stack. Deep links between screens ("open map at room X", "open Discover filtered by level Y") are typed actions rather than strings.
- **Injectable clock:** the app reads "now" through one provider, so tests can fix the time, and the time-of-day tint and Up next stay predictable.
- **Device compass:** uses DeviceOrientation, with the iOS permission request made only from the "Enable compass" tap. When it isn't available or permission is denied, the map falls back to north-up.
- **Motion:** CSS and Web Animations only, with every animation turned off under reduced motion. Nothing animates in a way that blocks input.
- **No external network calls** at runtime apart from loading fonts. No weather or location services, and no real GPS.
- **Presentation:** mobile-first design shown on the website inside an iPhone cut-out (frame, notch or dynamic island, status bar, home indicator), centred on a pale violet page. Every screen is designed and checked inside that frame at about 390×844. On a real phone-width screen the frame is dropped and the app fills the screen.

## Testing Decisions

- **Good tests check what a user can see or do**, not internal details. Tests find things by role and accessible name, act like a user, and check what appears on screen. No snapshot tests, and no assertions on CSS classes or animation state.
- **Seam 1, the whole rendered app:** Vitest + React Testing Library rendering the full app with a fixed clock and the demo data. It covers:
  - Up next labels at different times (weekday morning, after the last class, Saturday night)
  - picking a mood changes the quote and suggestion, the choice survives a reload the same day and resets the next day
  - tapping a mascot opens Discover with the level chip selected
  - feed filters and the empty state
  - the Ask flow: Post is disabled until valid, posting shows the message and puts the question at the top of the feed as Unanswered, and anonymous shows the placeholder name
  - opening a question detail and going back
  - tapping a room in Up next or searching from the campus peek or Discover opens the map with that block and floor selected
  - selecting a place shows the direction readout
  - Journey and Profile show "Coming soon"
- **Seam 2, campus geometry:** plain unit tests for room search (exact, case and spacing differences, unknown room) and for distance and direction (known point pairs give the expected 8-point label and roughly the expected metres, including the north/south and east/west edge cases).
- **Not tested:** animation, the 3D tilt, device-orientation hardware, and visual styling. These are checked by eye in the browser.
- **Prior art:** none yet, since the repo is new. The first tests set the pattern.

## Out of Scope

- Journey and Profile content beyond "Coming soon" screens.
- Separate screens for each level. Levels are reached through Discover's filters.
- Real sign-in, accounts, a backend, saved posts, notifications, or teachers actually answering.
- Live weather, real GPS, and walking routes or turn-by-turn directions.
- Real 3D mascot models (three.js or similar).
- Accurate floor and room data. Placements are approximate for the demo.
- Figma frames. The prototype replaces them.

## Further Notes

- The four mood names (Calm, Motivated, Curious, Overwhelmed) were suggested and not objected to. They're easy to rename in the demo data.
- Updated rule from the agreed UX rules: Home may have five sections, but each shows at most three items with "See all". Ask is no longer the single main action.
- The mascot source images are the four clay renders the user supplied in the session (blue bunny Buddy, orange cap Sage, yellow waving Spark, olive reading Sprout). They need copying into the repo and cutting out of their backgrounds.
- The campus reference is the supplied "FAST LHR Map" image. Its legend panels give the block and floor contents.
- The old Cloudflare tunnel is retired in favour of the artifact link.
