# 03: Mood card on Home

**What to build:** A compact card (about 180 px) at the top of Home: small "Salam, Abdullah", then "How's today feeling?" with four moods (Calm, Motivated, Curious, Overwhelmed). Picking one changes the card's animation (drifting jaali for Calm, rising sparks for Motivated, floating shapes for Curious, a slow paced breathing circle for Overwhelmed), the daily quote, and a gentle suggestion linking to the matching level. Quotes come from a hand-picked list of about 30 (Iqbal, perseverance and study lines, some Urdu in Nastaliq with English below), chosen consistently by date within the mood's pool. The choice is remembered for the day and cleared on a new day. A faint time-of-day tint (dawn, day, dusk, night) sits behind the card. Before a mood is picked the card shows a calm inviting default. All motion stops under reduced motion.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] Picking a mood changes the quote and suggestion (app-level test)
- [ ] Same mood on the same day gives the same quote; a reload the same day keeps the mood; the next day it resets (tests with fixed clock)
- [ ] The mood can be changed with one tap; the selected mood is marked in lime and announced
- [ ] Urdu quotes render right-to-left in Nastaliq with English beneath
- [ ] No animation under reduced motion
- [ ] Card is compact and looks right inside the iPhone frame
