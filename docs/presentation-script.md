# Rehnuma — Speaker script, Part 2 (the why)

Slides 13–36, each written out in detail.
Each slide: **what to say**, then **the line to land** (the one sentence to make sure the audience keeps).

---

## 13 · The problem is emotional, not informational

**Transition from the demo:** "That's everything the app does. Now the part that matters more: why every one of those things is built the way it is."

- Start with what students *already* have: Flex, email, WhatsApp groups. Information isn't missing.
- What stops a student asking is the *feeling* around asking. Three feelings in particular:
  - **Looking slow in front of classmates.** Ryan & Pintrich (1997) call this *help-seeking avoidance*: the students who most need help are often the ones who avoid asking, because asking threatens how others see them.
    - → So we built **anonymous asking**, and showed **"11 students wondered the same"**, which tells you you're not the only one.
  - **Bothering a teacher.** Hofstede's *power distance*: Pakistan scores 55, meaning the gap between student and teacher feels big and is accepted as normal.
    - → So teachers appear **as people**: a name, a sign-off, office hours, a room, and a **Send thanks** button. It shrinks the gap.
  - **Silence after asking.** When nothing happens after you ask, silence reads as rejection.
    - → So the **question tracker** shows the question was seen and someone is writing.
- This reframes the whole project: every screen is judged by one question — *does it lower the emotional cost of asking?*

**Line to land:** "We weren't solving a missing-information problem. We were solving a fear-of-asking problem."

---

## 14 · Designing for three levels of emotion (Norman)

- Don Norman, *Emotional Design* (2004): people respond to a design at three levels, and a design can succeed at one and fail at another.
- **Visceral — the first glance, before you read anything.**
  - Soft clay mascots, round shapes, a violet stage. The look says "safe" before a single word does.
- **Behavioural — while you're using it.**
  - Every press answers: the button squashes, it says *Posting…*, a toast confirms.
  - Nothing is ever greyed out without a reason.
- **Reflective — when you think back on it later.**
  - Journey is a *record*, not a scoreboard: no streaks.
  - A line from Iqbal to carry through the day.
  - You should leave feeling looked after, not measured.
- Why all three on purpose: a calm-looking app that breaks in use fails; an app that works but leaves you feeling guilty (missed streaks, red counts) also fails. Emotional intelligence needs all three.

**Line to land:** "Looks safe, feels responsive, and leaves you feeling cared for — not one of the three, all of them."

---

## 15 · Delight is earned from the bottom up (Walter)

- Aarron Walter, *Designing for Emotion* (2011): a pyramid — **functional → reliable → usable → pleasurable**. Each layer only counts if the one below holds.
- A cute mascot on an app that loses your question isn't charming, it's insulting. So we built it bottom-up:
  - **Functional:** verified teachers answer real questions about FAST.
  - **Reliable:** questions asked offline are saved and sent later; Undo after posting.
  - **Usable:** one tap to ask, *Help me choose* for who to ask, a Post button that explains itself.
  - **Pleasurable:** only then — your first question gets a warm moment, mascots react to your mood.
- Tie in the **peak–end rule** (Kahneman): people remember an experience by its best moment and how it ended. So the delight is placed at peaks (first question) and endings (a clear "Posted" finish), not sprinkled everywhere.

**Line to land:** "Delight sits on top of reliability, never in place of it."

---

## 16 · Naming a feeling makes it smaller (mood check-in)

- Why Home opens with "How's today feeling?" instead of content.
- **Affect labelling** — Lieberman et al. (2007): putting a feeling into words measurably reduces its intensity (lower amygdala activity in their brain-imaging study).
  - So *picking the word is itself the intervention*, not just data collection.
- **Four plain words** — Calm, Motivated, Curious, Overwhelmed — not a 1–10 score. A number feels like a test; a word feels like a conversation.
- **Hick's law:** decision time grows with the number of choices. Four is instant, even when you're already tired.
- **Empathy through motion:** the mascot acts out the mood (a droop, a hop) and says a few warm words. No advice, no lecturing.
- **Care without alarm:** three Overwhelmed days in a row bring a quiet, dismissible note with the advisor's hours. Never a red warning.
- Key rule: the answer changes **what the app offers**, never **how it judges you**.

**Line to land:** "Asking how you feel isn't decoration — naming it is already the help."

---

## 17 · Soft, round and a little cute, on purpose

- The visual style is a research decision, not a taste one.
- **Curvature** — Bar & Neta (2006): people prefer curved objects; sharp angles are read as threat.
  - → Pill buttons, pebble-shaped panels, radius 12–36. Nothing pointed.
- **Baby schema** — Lorenz; Glocker et al. (2009): big heads and round proportions make people softer and more patient.
  - → Round mascots guide each circle. Important limit: mascots carry **feelings, never facts** — real answers always come from real people.
- **Aesthetic–usability effect** — Kurosu & Kashimura (1995): attractive designs are judged easier to use.
  - → Calm polish buys patience while a teacher is still writing.
- **Colour with one job each:** violet for brand moments, ink for text, lime *only* for "this is selected." One meaning per colour means nothing to decode.
- For an app about asking when you're unsure, the look itself should lower your guard.

**Line to land:** "The shape of a button can lower someone's guard before they read a word."

---

## 18 · Waiting is easier when you can see the work

- The hardest moment for a student is after pressing Post — the wait.
- **Labour illusion** — Buell & Norton (2011): people wait more patiently, and value the result more, when they can see the effort behind it.
- **Operational transparency:** the tracker goes Sent → Seen → Writing → Answered, and it's moved by the teacher's *real* actions — opening the question marks it Seen, typing marks it Writing. It's not a fake progress bar.
- **Social presence:** "Mr. Usman is writing…" turns an empty wait into company.
- **Nielsen heuristic 1, visibility of system status:** a dot on Discover and the bell when something changes.
- **Respect for teachers too:** you can nudge — but only **once**. The student gets reassurance, the teacher doesn't get harassed.

**Line to land:** "We can't make teachers answer faster, but we can make the wait feel like company instead of silence."

---

## 19 · Every press answers back (feedback)

- Norman's **feedback** principle and Shneiderman's **informative feedback** (rule 3) say the same thing: never leave a person wondering whether it worked.
- **Four visible states for every control:** rest → pressed → busy → done.
  - A squash on press, *Posting…* with a spinner, then "Posted to Class."
- **Explain, don't disable.** We refused greyed-out buttons.
  - A disabled Post explains nothing and feels like a locked door.
  - Pressing Post early instead says *"Write your question first."* beside the field and moves focus there. (Also Nielsen 9: help users recover from errors.)
- **Closure** — Shneiderman rule 4: each flow ends with a clear finish — a toast with View or Undo — so the student knows the task is done.

**Line to land:** "A greyed-out button is a locked door with no sign. Ours tell you what's missing."

---

## 20 · Mistakes are safe here (forgiveness)

- Jef Raskin, *The Humane Interface* (2000): "Are you sure?" boxes train people to click Yes without reading. Undo is what actually saves them.
- **Undo over confirmation:** posting is instant, with "Posted to Class · Undo." You can also Edit and Take back later. (Shneiderman rule 6: easy reversal; Nielsen 3: user control.)
- **Confirm only real loss:** we ask only when something would be lost for good — "Discard your question?" — and it opens with **Keep editing** focused, so the safe choice is the default.
- **Prevention as care** (Nielsen 5): an anonymous post that contains a roll number gets *"This might identify you"* before it goes. That protects the very anonymity slide 13 promised.
- Error messages blame no one — wording matters for an anxious user.

**Line to land:** "If asking is scary, making a mistake while asking has to be safe."

---

## 21 · Calm, not compulsive (calm technology)

- Weiser & Brown (1995), and Amber Case's *Calm Technology* (2015): good technology informs without demanding attention — it lives in the periphery and comes to the centre only when needed.
- Students are already overloaded, so Rehnuma deliberately **does not compete for their time**.
- **Periphery:** a dot on the bell and Discover tab, not a red number you feel obliged to clear.
- **No streaks** — Deci & Ryan's **self-determination theory**: motivation that comes from autonomy lasts; motivation from obligation burns out. Missing a day costs nothing.
- **At most one gentle evening check-in**, and **notification settings that really change** what you get — turning off answer alerts removes them from the list and the dot.
- This is the opposite of engagement-maximising apps, on purpose: success is a student who got their answer and left.

**Line to land:** "We measured success by how calmly students leave, not how long they stay."

---

## 22 · It speaks like Lahore (cultural fit)

- Nielsen's heuristic 2 is *match between the system and the real world*. We took "real world" literally: the student's real world is Lahore and FAST, not a generic campus.
- **Language:** students think and type in Roman Urdu. So "lab kahan hai" and "canteen kahan" just work: the search drops the filler words and maps everyday words (canteen → cafe) before it searches.
  - English stays the main language of the interface, because that's the language of the university. Roman Urdu is understood, not forced.
- **Rhythm of the day:** the greeting changes with the time: Subah, Salam, Shaam, Shab bakhair. On Friday, Up next shows the Jumu'ah break. The app knows what a student's day actually looks like.
- **Real content, no placeholders:** FAST blocks A–F, CS-12, Flex, sessionals. A student recognises every name on screen.
- **Iqbal in Nastaliq:** the daily line is in the script it was written in, which carries meaning that a translation alone doesn't.
- The emotional point: being understood in your own words is itself a signal. It says *this was made for you*, and an app made for you is easier to trust with a question.

**Line to land:** "When the app understands 'lab kahan hai', the student knows it was made for them."

---

## 23 · Trust is built when things go wrong (reliability)

- Campus Wi-Fi drops. That's a fact of life at FAST.
- Think about what that means for our user: a student finally works up the courage to ask, presses Post, and the question disappears. That is the **worst moment this app could possibly create**, because it punishes exactly the behaviour we're trying to encourage.
- In our heuristic evaluation this was our **only severity-4 finding**: a usability catastrophe on Nielsen's scale.
- What we changed:
  - **Plain language** (Nielsen 9): a calm banner, "You're offline. You can still read." No error codes, no red.
  - **Nothing is lost:** a question asked offline is kept and marked **Not sent yet**, with a **Retry** button.
  - **Recovery without effort:** it sends itself automatically when the connection comes back.
- This is Walter's pyramid from slide 15 in practice: reliability comes before pleasure. All the warmth in the app means nothing if the app can lose your question.

**Line to land:** "People don't trust an app because nothing goes wrong. They trust it because of what happens when something does."

---

## 24 · Navigation: five tabs, four circles, every path one tap from Home

- **A flat tab bar of five tabs**, always on screen. Every top-level place is visible, so students *recognise* where to go instead of having to *remember* it (Nielsen 6, recognition over recall; Norman's visibility).
- **Ask is a sheet, not a page.** It opens over whatever tab you're on, so asking never costs you your place. Close it and you're exactly where you were; your draft is kept.
- **Four circles** (Advisory, Panel, Class, Room) are the mental model for *who answers*. One concept, used everywhere.
- Walk the table quickly, one row each:
  - **Home:** mood → suggestion → Discover; an Up next tile → that room on the map; a new answer → the question.
  - **Ask:** Help me choose → Already asked? → open the existing question (draft kept) → Post → toast → Undo.
  - **Discover:** bell → Notifications; search; browse by level; a teacher → their room → the map.
  - **Question:** ⋯ → Edit, Take back, Report; reactions; Send thanks; one Nudge.
  - **Profile:** text size, Reduce motion, Help, Shortcuts, Teacher side.
- The point: no dead ends and no deep trees. Every room mentioned anywhere is a link to the map, so the app's pieces connect to each other.

**Line to land:** "Nothing is more than one tap from Home, and asking never takes you away from where you were."

---

## 25 · Type, colour and space that stay out of the way (visual design)

- The visual system is deliberately **small, so it can be strict**. A strict system is one the eye learns quickly.
- **Typography, each font with one job:**
  - **Fraunces** for headings and times: warm and a little characterful, so the app doesn't feel like an admin system.
  - **Inter** for reading: neutral and very legible at small sizes.
  - **Nastaliq** for Urdu, so Iqbal appears in its proper script.
  - A **hand font only in speech bubbles**, so it always means "a mascot is talking," never information.
- **Colour, each with one job:**
  - **Violet** for brand moments. **Ink** for all text. **Lime only for "selected."**
  - Because lime is never used for anything else, the eye finds the selection *pre-attentively*, before conscious reading.
- **Space and shape:**
  - One column, a 4-point spacing grid, corner radius 12–36.
  - **44 px touch targets**, so nothing is fiddly to tap.
  - Groups are tinted regions, so we don't need divider lines at all.

**Line to land:** "When every colour has one job, the student never has to work out what a colour means."

---

## 26 · The five principles of screen layout

- Home shows all five principles at once, so use it as the example.
- **Grouping:** three tinted groups (Today, Your people, Campus). This is the Gestalt principle of *common region*: things inside the same tinted area are read as belonging together. Three groups are far easier to scan than twelve floating cards.
- **Ordering:** feeling first, then what's new, then what's next. That's the order a student thinks in when they open the app: *how am I, did anyone answer, where do I need to be?*
- **Alignment:** one left edge for everything; the Up next tiles sit on a three-column grid; times use tabular numbers so they line up.
- **Whitespace:** more space *between* groups than *inside* them. The spacing itself does the grouping, which is why no dividers are needed.
- **Decoration:** rare, and always with a job. Mascots mark the circles; a faint + and × pattern sits on violet only. Nothing is decorative for its own sake.

**Line to land:** "The layout follows the order a student thinks in: how I feel, what's new, where I'm going."

---

## 27 · Dialogs, messages and progress (interface elements)

- The rule: **each element type has one job**, so it means the same thing everywhere in the app. A student who's seen one toast knows what every toast means.
- **Confirm dialogs: only for real, permanent loss.** "Discard your question?", "Delete all my questions?", and the privacy check "This might identify you." Rare on purpose, so they're actually read (Raskin, slide 20).
- **Toasts: something finished, plus a way back.** "Posted to Class" with Undo, "Answer posted" with View, "Your first question!"
- **Banners: a state that lasts.** "You're offline", "Your question got an answer", the gentle three-heavy-days note.
- **Inline messages: fix this field, right here.** "Pick who should answer", "Write your question first", placed beside the field with focus moved to it.
- **Progress: something is happening.** The Posting… spinner, skeletons while loading, the Sent → Answered tracker, typing dots.
- **Empty states: never a blank screen.** "You're all caught up" or "Nothing here yet" with an Ask a question button, so even an empty screen has a next step.

**Line to land:** "Every message type has one job, so students learn the language of the app once."

---

## 28 · Shneiderman's eight golden rules

- Shneiderman's rules are the classic checklist for interface design. Every one of the eight maps to something visible in the app; I'll go through them briefly.
- **1. Consistency:** one token file for every colour and size; lime only means selected; Back, sheets and dialogs behave the same everywhere.
- **2. Universal usability:** large text, Reduce motion, keyboard shortcuts, screen-reader names, and Roman Urdu. Novices and experts, different abilities, different languages. The next slide goes through it in full.
- **3. Informative feedback:** Posting…, Posted to Class, Seen and Writing, the dot.
- **4. Dialogs that yield closure:** pick → write → Posting… → Posted, with Undo. Every flow has a clear end.
- **5. Prevent errors:** Already asked? suggestions, the privacy check, the course tag, a character counter.
- **6. Easy reversal:** Undo, Edit, Take back; Discard asks first.
- **7. Keep users in control:** nothing ever posts by itself; only one nudge; settings that really change behaviour.
- **8. Reduce short-term memory load:** level descriptions are shown, not remembered; drafts are kept; recent searches are saved.
- The strongest three for our users: **feedback, error prevention and easy reversal**, because together they make asking feel safe.

**Line to land:** "All eight rules show up on screen, but feedback, prevention and reversal are the ones that make asking feel safe."

---

## 29 · Universal usability: one app that works for everyone

- This is Shneiderman's **rule 2, "cater to universal usability"**, in depth. The rule says one interface is used by very different people, so the design has to serve all of them: **novices and experts, different abilities, ages, languages, devices and conditions.**
- The test we used: **each feature helps one group without getting in anyone else's way.** No special "accessible version", no mode you have to go looking for. Large text doesn't slow down an expert; shortcuts don't confuse a beginner.
- **Novices:** a five-page intro on first launch with quick icon highlights of everything the app does, and it can be opened again from Profile → How Rehnuma works. The Ask sheet helps you choose who should answer, so you don't have to know the four circles yet.
- **Experts:** keyboard shortcuts, N opens Ask and / jumps to search, and a sideways swipe moves between tabs. Beginners never see these, so they cost nothing.
- **Low vision and dyslexia:** Large text, and Easier reading switches to Atkinson Hyperlegible with wider letter and line spacing. Every text colour is tested against WCAG AA, 4.5:1.
- **Motion sensitivity, ADHD, migraines:** Reduce motion and Focus mode. Mascots hold still, nothing moves, no decoration. The device's own reduce-motion setting is always followed too.
- **Slow readers and motor needs:** every tap target is 44 px; Give me more time keeps messages like Undo on screen until you close them.
- **Screen-reader and keyboard users:** every control has a name, the whole app works from the keyboard, and automated axe checks run on every screen.
- **Colour blindness:** selected is never shown by colour alone: a ✓ and bold text as well as lime.
- **Language:** search understands Roman Urdu, the way students actually type: "canteen kahan hai" finds the cafe.
- **Can't type or can't hear:** voice typing in Ask, always editable before posting; teacher voice notes always come with a transcript.
- **Physical access:** Discover → Getting around lists lifts, ramps, accessible washrooms and quiet rooms block by block, as a list before the map because screen readers can't use a map.
- **Weak connection:** an offline banner says what still works; questions wait and post when you're back.
- **Demo buttons:** show the intro (novice), switch to Large text, search "lab kahan hai", open Getting around, go offline.

**Line to land:** "Universal usability isn't a separate mode. It's one app where every student, beginner or expert, any ability, any language, finds their way."

---

## 30 · Norman's design principles

- Norman's principles from *The Design of Everyday Things* are about making an interface understandable without instructions.
- **Visibility:** five tabs always on screen; the dot when something is new; Up next right under the mood picker.
- **Feedback:** buttons squash when pressed; toasts confirm; the tracker moves as the teacher reads and types.
- **Constraints:** one circle per question, 280-character questions, one nudge. Constraints stop mistakes before they happen and keep questions focused for teachers.
- **Mapping:** the compass follows the direction you're facing; tapping a room tile opens that exact room on the map. What you touch matches what happens.
- **Consistency:** the student side and the teacher side use the same patterns, so a TA who's also a student doesn't have to learn two apps.
- **Affordances and signifiers:** a grabber handle on sheets says "drag me"; chevrons on links say "this goes somewhere"; pins on rooms say "this is a place."
- **Conceptual model:** four circles = who answers; a question travels Sent → Answered. Two simple ideas explain the whole app.

**Line to land:** "If a student can explain the app as 'four circles, and your question travels to an answer', the conceptual model works."

---

## 31 · Theo Mandel's golden rules

- Mandel groups interface design into three rules, and they summarise most of what we've shown.
- **Place users in control:**
  - Back, Escape and swipe-down to close sheets: there's always a way out.
  - Undo on posting; anonymity is a choice, not a default forced on you.
  - Reduce motion and keyboard shortcuts let users shape the app to themselves.
- **Reduce users' memory load:**
  - Circles are named by level only, one name each (this was a fix from our evaluation).
  - Up next tiles show day, time and room, so you don't have to remember your timetable.
  - Drafts are kept; the bell is the single place for news; search works the way you talk.
- **Make the interface consistent:**
  - One token file; the same dialogs, the same Back, the same validation everywhere.
  - Every type style has one job.

**Line to land:** "The student is in control, has little to remember, and never meets the same thing working two different ways."

---

## 32 · Nielsen's ten heuristics

- Nielsen's ten heuristics were also the basis for our evaluation on the next slide, so here's how each one appears in the final app.
- **1. Visibility of status:** the tracker, the dot, Posting…, the offline banner.
- **2. Match the real world:** Roman Urdu, Jumu'ah, real FAST rooms; "Room" now says *lab staff and classmates*, which is who actually answers.
- **3. User control and freedom:** Undo, edit and take back, Back everywhere, Escape closes.
- **4. Consistency and standards:** lime only for selected, one date format, the intro shown inside the phone like everything else.
- **5. Error prevention:** Already asked?, the privacy check, the course tag.
- **6. Recognition rather than recall:** the hint beside the mood picker, level descriptions, one name per circle.
- **7. Flexibility and efficiency:** swipe between tabs, N to ask, / to search, recent searches. Fast paths for regular users without getting in the way of new ones.
- **8. Aesthetic and minimalist design:** three groups, the day said once, the feed six at a time.
- **9. Help users recover from errors:** Post says what's missing; Not sent yet + Retry.
- **10. Help and documentation:** the first-run intro, Help me choose, the Shortcuts list.

**Line to land:** "All ten heuristics are visible in the final app, and several of them are there because the evaluation told us they were missing."

---

## 33 · Heuristic evaluation: what we found and what we changed

- We evaluated our own prototype against Nielsen's heuristics and rated every issue on his **0–4 severity scale**: 4 is a catastrophe, 1 is cosmetic. The full workbook is in a separate PDF.
- **12 issues found, all 12 fixed and re-tested.**
- Walk through the most serious:
  - **Severity 4: a question asked offline was lost** (heuristic 9). Fixed with saving, Not sent yet and Retry (slide 23).
  - **Severity 3: anonymous posts could reveal a roll number** (heuristic 5). Now the app warns: "This might identify you." This one mattered most emotionally, because anonymity is the core promise.
  - **Severity 3: no sign of progress while waiting** (heuristic 1). This led to the Sent → Answered tracker.
  - **Severity 3: notifications only reachable from Home.** Now there's a bell on Discover and a dot on the tab.
  - **Severity 3: "Room" said classmates, but staff answered.** Relabelled to "Lab staff and classmates": the label now matches reality.
  - **Severity 3: a greyed-out Post with no reason.** Now Post explains what's missing (slide 19).
- The smaller ones (severity 1–2): an optional course tag, the feed six at a time instead of 16, shortcuts for regulars, and the intro moved inside the phone.
- The point: many of the features we demoed exist *because* the evaluation found the gap.

**Line to land:** "The evaluation didn't just score the app. It designed several of its best features."

---

## 34 · Accessibility: emotionally intelligent includes everyone

- The principle: **care that only reaches some users isn't care.** An emotionally intelligent app has to include students and teachers with different abilities.
- We checked ourselves against **WCAG 2.2** and the mistakes designers most often make.
- **Focus mode**, for ADHD, migraines, or exam week: no decoration, nothing moves.
- **Easier reading:** Atkinson Hyperlegible, a font designed for low vision, with wider letter and line spacing.
- **Undo that waits for you:** the toast pauses while focused, can be closed with ×, or can stay until you close it. A slow reader or screen-reader user still has time to reach it (WCAG timing).
- **Voice typing in Ask**, always editable before posting; typing stays just as easy.
- **Teacher voice notes always come with a transcript**, plus speed control, so a deaf or hard-of-hearing student never misses an answer.
- **Never colour alone:** selected is shown with a ✓ and bolder text as well as lime. Tap targets are 44 px.
- **Getting around** (from the demo): a list before the map, because screen readers can't use a map; a broken lift is said in words.
- **Tested, not assumed:** automated axe checks on every screen, full keyboard use, and every control has a name.

**Line to land:** "If the care only reaches some students, it isn't care."

---

## 35 · The research behind the decisions

- This slide is the summary of Part 2: **every major design decision traces back to a source.**
- Don't read the table row by row; instead, connect each row to a slide they've seen:
  - Ryan & Pintrich and Hofstede → anonymous asking, "wondered the same", teachers as people (slide 13).
  - Norman's *Emotional Design* → visceral look, behavioural feedback, reflective Journey (14).
  - Walter → reliability before delight (15, 23).
  - Lieberman → the four-word mood check-in (16).
  - Bar & Neta and the baby schema → round shapes and soft mascots (17).
  - Buell & Norton → the Seen and Writing tracker (18).
  - Raskin → Undo over confirmation (20).
  - Weiser & Brown and Deci & Ryan → a dot not a count, no streaks (21).
  - Nielsen, Shneiderman, Norman and Mandel → the rules we applied and evaluated against (28–32).
  - WCAG 2.2 and GOV.UK guidance → Undo timing, target size, colour plus shape, list before map (33).
- The point to make: nothing in the app is there just because it looked nice. Each choice has a reason we can name.

**Line to land:** "Every row in this table is a decision you've already seen on screen."

---

## 36 · Thank you (process)

- Close with how the app was built, because process is what makes the decisions trustworthy:
  - **Eight feedback rounds**, and each round changed the real screens, not just a mockup.
  - **A heuristic evaluation**, with every issue fixed and re-tested.
  - **260+ automated tests** that use the app the way a person does: by role and by name, like a screen reader would. That's also a check on accessibility.
- Restate the idea in one sentence: Rehnuma is a guide that never makes you feel silly for asking.
- Invite questions, and offer to drive the live app on the right to answer any of them.

**Line to land:** "Rehnuma means guide, and a good guide never makes you feel silly for asking. Thank you. Any questions?"
