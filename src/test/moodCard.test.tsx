import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup as cleanupAll, screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

const moods = () => screen.getByRole("radiogroup", { name: /how's today feeling/i });
const mood = (name: string) => within(moods()).getByRole("radio", { name });
const quoteText = () => screen.getByRole("blockquote").textContent;
/** The mood card's own section, so Home's other level links (e.g. Your circles) don't match. */
const moodCard = () => moods().closest("section") as HTMLElement;

describe("mood card", () => {
  it("picking a mood shows a quote and a suggestion that fit it", async () => {
    const { user } = renderApp();

    await user.click(mood("Calm"));
    const calmQuote = quoteText();
    const calmSuggestion = within(moodCard()).getByRole("button", { name: /circle|team|panel/i }).textContent;

    await user.click(mood("Overwhelmed"));
    expect(quoteText()).not.toEqual(calmQuote);
    const suggestion = screen.getByRole("button", { name: /sage and the advisory team can help with workload/i });
    expect(suggestion.textContent).not.toEqual(calmSuggestion);
  });

  it("keeps the same quote for a mood all day, and moves on the next day", async () => {
    const { user, unmount } = renderApp({ now: new Date(2026, 2, 2, 8, 0) });
    await user.click(mood("Curious"));
    const morning = quoteText();
    await user.click(mood("Calm"));
    await user.click(mood("Curious"));
    expect(quoteText()).toEqual(morning);
    unmount();

    const later = renderApp({ now: new Date(2026, 2, 2, 21, 30) });
    await later.user.click(mood("Curious"));
    expect(quoteText()).toEqual(morning);
    later.unmount();

    // Across a week the Curious pool rotates rather than repeating one line.
    const seen = new Set<string | null>();
    for (let day = 2; day < 9; day++) {
      const r = renderApp({ now: new Date(2026, 2, day, 9, 0) });
      await r.user.click(mood("Curious"));
      seen.add(quoteText());
      r.unmount();
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  it("remembers the mood after a reload the same day and clears it the next day", async () => {
    const first = renderApp({ now: new Date(2026, 2, 2, 8, 0) });
    await first.user.click(mood("Motivated"));
    const quote = quoteText();
    first.unmount();

    renderApp({ now: new Date(2026, 2, 2, 23, 50) });
    expect(mood("Motivated")).toHaveAttribute("aria-checked", "true");
    expect(quoteText()).toEqual(quote);
    screen.getByRole("button", { name: /spark and the panel/i }); // the suggestion is back too
    cleanupAll();

    renderApp({ now: new Date(2026, 2, 3, 7, 0) });
    for (const name of ["Calm", "Motivated", "Curious", "Overwhelmed"]) {
      expect(mood(name)).toHaveAttribute("aria-checked", "false");
    }
    expect(screen.queryByRole("blockquote")).not.toBeInTheDocument();
    expect(screen.getByText(/pick the one that fits/i)).toBeInTheDocument();
  });

  it("changes mood with one tap, marks only the new one and announces it", async () => {
    const { user } = renderApp();
    expect(screen.getByText(/pick the one that fits/i)).toBeInTheDocument();

    await user.click(mood("Calm"));
    await user.click(mood("Curious"));

    expect(mood("Curious")).toHaveAttribute("aria-checked", "true");
    expect(mood("Calm")).toHaveAttribute("aria-checked", "false");
    expect(screen.getByRole("status")).toHaveTextContent(/feeling curious/i);
  });

  it("the suggestion opens Discover", async () => {
    const { user } = renderApp();
    await user.click(mood("Overwhelmed"));

    await user.click(screen.getByRole("button", { name: /sage and the advisory team/i }));

    expect(screen.getByRole("heading", { name: "Discover", level: 1 })).toBeInTheDocument();
  });

  it("shows Urdu quotes right-to-left in Urdu, with the English beneath", async () => {
    let urduQuotes = 0;
    for (let day = 2; day < 10; day++) {
      const r = renderApp({ now: new Date(2026, 2, day, 9, 0) });
      await r.user.click(mood("Motivated"));
      const quote = screen.getByRole("blockquote");
      const urdu = quote.querySelector('[lang="ur"]');
      if (urdu) {
        urduQuotes++;
        expect(urdu).toHaveAttribute("dir", "rtl");
        expect(urdu.textContent).toMatch(/[\u0600-\u06FF]/);
        const english = within(quote).getByText(/[a-z]{3,}/i);
        expect(urdu.compareDocumentPosition(english) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      }
      r.unmount();
    }
    expect(urduQuotes).toBeGreaterThan(0);
  });

  it("quotes come from writers and thinkers, never scripture", async () => {
    const authors = new Set<string>();
    for (let day = 2; day < 12; day++) {
      for (const name of ["Calm", "Motivated", "Curious", "Overwhelmed"]) {
        const r = renderApp({ now: new Date(2026, 2, day, 9, 0) });
        await r.user.click(mood(name));
        const figure = screen.getByRole("figure");
        expect(figure.textContent).not.toMatch(/qur'?an|allah/i);
        authors.add(within(figure).getByText((_, el) => el?.tagName === "FIGCAPTION").textContent ?? "");
        r.unmount();
      }
    }
    const all = [...authors].join("|");
    expect(all).toMatch(/Mirza Ghalib/);
    expect(all).toMatch(/Seneca/);
  });

  it("a mascot plays in the card: Spark before a pick, then the picked mood's circle mascot", async () => {
    const { user } = renderApp();
    const card = () => moods().closest("section") as HTMLElement;
    expect(within(card()).getByRole("button", { name: "Spark is playing. Tap to make Spark jump." })).toBeInTheDocument();

    await user.click(mood("Overwhelmed"));
    expect(await within(card()).findByRole("button", { name: /^Sage is playing/ })).toBeInTheDocument();

    await user.click(mood("Curious"));
    const buddy = await within(card()).findByRole("button", { name: "Buddy is playing. Tap to make Buddy jump." });
    await user.click(buddy); // tapping is harmless and keeps it in place
    expect(within(card()).getByRole("button", { name: /^Buddy is playing/ })).toBeInTheDocument();
  });

  it("after a pick the mascot says a short line that fits the mood", async () => {
    const { user } = renderApp();
    expect(within(moodCard()).queryByText("Deep breath with me.")).not.toBeInTheDocument();

    await user.click(mood("Overwhelmed"));
    expect(await within(moodCard()).findByText("Deep breath with me.")).toBeInTheDocument();

    await user.click(mood("Motivated"));
    expect(within(moodCard()).queryByText("Deep breath with me.")).not.toBeInTheDocument();
    expect(await within(moodCard()).findByText("Let's go, one step at a time!")).toBeInTheDocument();
  });

  it("late at night the mascot is asleep until tapped", async () => {
    const { user } = renderApp({ now: new Date(2026, 2, 2, 23, 30) });

    await user.click(within(moodCard()).getByRole("button", { name: "Spark is asleep. Tap to wake Spark." }));
    expect(within(moodCard()).getByRole("button", { name: /^Spark is playing/ })).toBeInTheDocument();
  });

  it("is awake in the day", () => {
    renderApp({ now: new Date(2026, 2, 2, 14, 0) });
    expect(within(moodCard()).queryByRole("button", { name: /asleep/ })).not.toBeInTheDocument();
  });

  describe("with reduced motion", () => {
    let original: typeof window.matchMedia;
    beforeEach(() => {
      original = window.matchMedia;
      window.matchMedia = ((query: string) => ({
        ...original(query),
        matches: query.includes("prefers-reduced-motion: reduce"),
      })) as typeof window.matchMedia;
    });
    afterEach(() => {
      window.matchMedia = original;
    });

    it("the breathing guide holds still and gives the count in words instead", async () => {
      const { user } = renderApp();
      await user.click(mood("Overwhelmed"));

      expect(screen.getByText(/breathe in for 4, ?out for 6/i)).toBeInTheDocument();
      expect(screen.queryByText(/^breathe in$/i)).not.toBeInTheDocument();
    });

    it("the mascot rests in place but can still be tapped", async () => {
      const { user } = renderApp();
      await user.click(mood("Calm"));
      const sprout = await screen.findByRole("button", { name: /^Sprout is playing/ });
      expect(sprout).toHaveAttribute("data-resting");
      await user.click(sprout);
    });
  });

  it("without reduced motion the breathing guide paces the breath", async () => {
    const { user } = renderApp();
    await user.click(mood("Overwhelmed"));

    expect(screen.getByText(/^breathe in$/i)).toBeInTheDocument();
  });
});
