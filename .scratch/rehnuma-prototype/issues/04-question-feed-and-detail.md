# 04: Question feed and detail

**What to build:** Discover shows the full question feed as cards (level mascot, title, snippet, answered state, verified-teacher badge) with filter chips: All, Advisory, Panel, Class, Room, plus Answered and Unanswered. A filter with no results shows a friendly empty state with a prompt to ask. Tapping a question opens a shared detail screen with the question, its level mascot, the verified teacher's answer with a badge and replies; unanswered questions say they're waiting for an answer; back returns to where the student was. Home gains a "For you" section showing three answered questions from Abdullah's classes, with "See all" going to Discover's feed. The feed lives in an in-memory store that later tickets (Ask, circles, search) build on.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] Level and answered filters narrow the feed; the empty state appears when nothing matches (tests)
- [ ] Tapping a card opens its detail; back returns to the previous screen (test)
- [ ] "For you" shows exactly three answered questions; "See all" opens Discover (test)
- [ ] Discover lays out search/featured/levels/teachers slots in spec order so later tickets fill them
- [ ] Looks right inside the iPhone frame
