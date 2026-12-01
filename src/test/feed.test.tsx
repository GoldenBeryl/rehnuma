import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp, openWholeFeed } from "./renderApp";

async function openDiscoverFeed() {
  const app = renderApp();
  await openWholeFeed(app.user);
  return { ...app, feed: screen.getByRole("list", { name: /questions/i }) };
}

const filters = () => screen.getByRole("group", { name: /filter questions/i });

describe("Discover question feed", () => {
  it("shows question cards from every level with All selected", async () => {
    const { feed } = await openDiscoverFeed();

    expect(within(filters()).getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "true");
    const cards = within(feed).getAllByRole("listitem");
    expect(cards.length).toBeGreaterThanOrEqual(12);
    for (const level of ["Advisory", "Panel", "Class", "Room"]) {
      expect(within(feed).getAllByText(level).length).toBeGreaterThan(0);
    }
  });

  it("a level chip narrows the feed to that level", async () => {
    const { user, feed } = await openDiscoverFeed();
    expect(within(feed).getByRole("button", { name: /summer semester/i })).toBeInTheDocument();

    await user.click(within(filters()).getByRole("button", { name: "Panel" }));

    expect(within(filters()).getByRole("button", { name: "Panel" })).toHaveAttribute("aria-pressed", "true");
    expect(within(filters()).getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "false");
    const cards = within(feed).getAllByRole("listitem");
    expect(cards.length).toBeGreaterThan(0);
    for (const card of cards) expect(within(card).getByText("Panel")).toBeInTheDocument();
    expect(within(feed).queryByRole("button", { name: /summer semester/i })).not.toBeInTheDocument();
  });

  it("Answered and Unanswered narrow by answered state, and combine with a level", async () => {
    const { user, feed } = await openDiscoverFeed();

    await user.click(within(filters()).getByRole("button", { name: "Unanswered" }));
    let cards = within(feed).getAllByRole("listitem");
    expect(cards.length).toBeGreaterThan(0);
    for (const card of cards) expect(within(card).getByText(/waiting for an answer/i)).toBeInTheDocument();

    await user.click(within(filters()).getByRole("button", { name: "Answered" }));
    expect(within(filters()).getByRole("button", { name: "Unanswered" })).toHaveAttribute("aria-pressed", "false");
    cards = within(feed).getAllByRole("listitem");
    for (const card of cards) {
      expect(within(card).getByText(/answered by/i)).toBeInTheDocument();
      expect(within(card).getByText(/verified teacher/i)).toBeInTheDocument();
    }

    await user.click(within(filters()).getByRole("button", { name: "Room" }));
    cards = within(feed).getAllByRole("listitem");
    expect(cards.length).toBeGreaterThan(0);
    for (const card of cards) {
      expect(within(card).getByText("Room")).toBeInTheDocument();
      expect(within(card).getByText(/answered by/i)).toBeInTheDocument();
    }
  });

  it("shows a friendly empty state with a prompt to ask when nothing matches, and clearing brings the feed back", async () => {
    const { user } = await openDiscoverFeed();

    // Advisors answer quickly: every Advisory question in the demo has an answer.
    await user.click(within(filters()).getByRole("button", { name: "Advisory" }));
    await user.click(within(filters()).getByRole("button", { name: "Unanswered" }));

    expect(screen.queryByRole("list", { name: /questions/i })).not.toBeInTheDocument();
    expect(screen.getByText(/nothing here yet/i)).toBeInTheDocument();
    expect(screen.getByText("Nobody's asked this yet.")).toBeInTheDocument(); // the mascot's bubble
    expect(screen.getByRole("button", { name: /ask a question/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /clear filters/i }));
    expect(screen.getByRole("list", { name: /questions/i })).toBeInTheDocument();
    expect(within(filters()).getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "true");
  });

  it("the empty state's Ask button opens the Ask sheet", async () => {
    const { user } = await openDiscoverFeed();
    await user.click(within(filters()).getByRole("button", { name: "Advisory" }));
    await user.click(within(filters()).getByRole("button", { name: "Unanswered" }));

    await user.click(screen.getByRole("button", { name: /ask a question/i }));

    expect(screen.getByRole("dialog", { name: /ask a question/i })).toBeInTheDocument();
  });

  it("shows six questions at a time, with Show more for the rest", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Discover" }));
    const list = () => within(screen.getByRole("list", { name: "Questions" })).getAllByRole("listitem");
    expect(list()).toHaveLength(6);
    await user.click(screen.getByRole("button", { name: /^show 6 more/i }));
    expect(list()).toHaveLength(12);
  });
});
