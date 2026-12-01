import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

const filters = () => screen.getByRole("group", { name: /filter questions/i });
const circles = () => screen.getByRole("region", { name: /your circles/i });

function expectDiscoverFilteredTo(level: string) {
  expect(screen.getByRole("heading", { level: 1, name: "Discover" })).toBeInTheDocument();
  expect(within(filters()).getByRole("button", { name: level })).toHaveAttribute("aria-pressed", "true");
  expect(within(filters()).getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "false");
  const cards = within(screen.getByRole("list", { name: /questions/i })).getAllByRole("listitem");
  expect(cards.length).toBeGreaterThan(0);
  for (const card of cards) expect(within(card).getByText(level)).toBeInTheDocument();
}

describe("Home: Your circles", () => {
  it("shows the four mascots in level order, each named by its level", () => {
    renderApp();

    const buttons = within(circles()).getAllByRole("button");
    expect(buttons).toHaveLength(4);
    expect(buttons[0]).toHaveAccessibleName(/^advisory circle$/i);
    expect(buttons[1]).toHaveAccessibleName(/^panel circle$/i);
    expect(buttons[2]).toHaveAccessibleName(/^class circle$/i);
    expect(buttons[3]).toHaveAccessibleName(/^room circle$/i);
  });

  it("tapping a mascot opens Discover's feed with that level selected, and the chip clears it", async () => {
    const { user } = renderApp();

    await user.click(within(circles()).getByRole("button", { name: /^panel circle$/i }));

    expectDiscoverFilteredTo("Panel");
    expect(screen.getByRole("heading", { name: /all questions/i })).toHaveFocus();

    await user.click(within(filters()).getByRole("button", { name: "Panel" }));
    expect(within(filters()).getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "true");
  });

  it("a mascot tap clears an earlier answered-state filter so the level isn't hidden", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Discover" }));
    await user.click(within(filters()).getByRole("button", { name: "Unanswered" }));
    await user.click(screen.getByRole("button", { name: "Home" }));

    await user.click(within(circles()).getByRole("button", { name: /^advisory circle$/i }));

    expectDiscoverFilteredTo("Advisory");
    expect(within(filters()).getByRole("button", { name: "Unanswered" })).toHaveAttribute("aria-pressed", "false");
  });
});

describe("Discover: Browse by level", () => {
  const browse = () => screen.getByRole("region", { name: /browse by level/i });

  it("shows the four levels as cards, and tapping one filters the feed to it", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Discover" }));

    const cards = within(browse()).getAllByRole("button");
    expect(cards).toHaveLength(4);
    expect(cards[3]).toHaveAccessibleName(/^room circle$/i);

    await user.click(within(browse()).getByRole("button", { name: /^class circle$/i }));

    expectDiscoverFilteredTo("Class");
    expect(screen.getByRole("heading", { name: /all questions/i })).toHaveFocus();
  });
});
