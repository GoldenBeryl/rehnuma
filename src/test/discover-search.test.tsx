import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

async function openDiscover() {
  const app = renderApp();
  await app.user.click(screen.getByRole("button", { name: "Discover" }));
  return { ...app, search: screen.getByRole("searchbox", { name: /search questions, teachers and rooms/i }) };
}

const results = () => screen.getByRole("region", { name: /search results/i });

describe("Discover search", () => {
  it("typing shows matching questions, teachers and rooms, grouped by kind", async () => {
    const { user, search } = await openDiscover();

    await user.type(search, "cs-12");

    const questions = within(results()).getByRole("list", { name: /matching questions/i });
    expect(within(questions).getByRole("button", { name: /projector in cs-12/i })).toBeInTheDocument();
    const teachers = within(results()).getByRole("list", { name: /matching teachers/i });
    expect(within(teachers).getByText("Ms. Mahnoor Ali")).toBeInTheDocument();
    const rooms = within(results()).getByRole("list", { name: /matching rooms/i });
    expect(within(rooms).getByRole("button", { name: /cs-12.*c-block.*2nd floor/i })).toBeInTheDocument();
  });

  it("finds teachers by name and department, and only shows the kinds that match", async () => {
    const { user, search } = await openDiscover();

    await user.type(search, "hira");

    const teachers = within(results()).getByRole("list", { name: /matching teachers/i });
    expect(within(teachers).getByText("Ms. Hira Tariq")).toBeInTheDocument();
    expect(within(teachers).getByText(/computer science/i)).toBeInTheDocument();
    expect(within(results()).queryByRole("list", { name: /matching rooms/i })).not.toBeInTheDocument();
  });

  it("choosing a room result opens the map with its block and floor highlighted", async () => {
    const { user, search } = await openDiscover();

    await user.type(search, "cs12");
    await user.click(within(results()).getByRole("button", { name: /^cs-12,/i }));

    expect(screen.getByRole("button", { name: /^c-block/i })).toHaveAttribute("aria-pressed", "true");
    const sheet = screen.getByRole("dialog", { name: /c-block/i });
    expect(within(sheet).getByRole("tab", { name: /2nd/i })).toHaveAttribute("aria-selected", "true");
    expect(within(sheet).getByRole("listitem", { current: "location" })).toHaveTextContent("CS-12");
  });

  it("choosing a question result opens its detail", async () => {
    const { user, search } = await openDiscover();

    await user.type(search, "print near");
    await user.click(within(results()).getByRole("button", { name: /print near c-block/i }));

    expect(screen.getByRole("heading", { level: 1, name: /where can i print near c-block/i })).toBeInTheDocument();
  });

  it("no matches shows a friendly message with a prompt to ask", async () => {
    const { user, search } = await openDiscover();

    await user.type(search, "zzqx");

    expect(within(results()).getByText(/no matches for “zzqx”/i)).toBeInTheDocument();
    expect(within(results()).getByText("I looked everywhere!")).toBeInTheDocument(); // the mascot's bubble
    await user.click(within(results()).getByRole("button", { name: /ask a question/i }));
    expect(screen.getByRole("dialog", { name: /ask a question/i })).toBeInTheDocument();
  });

  it("clearing the search hides the results", async () => {
    const { user, search } = await openDiscover();
    await user.type(search, "hira");
    expect(results()).toBeInTheDocument();

    await user.clear(search);

    expect(screen.queryByRole("region", { name: /search results/i })).not.toBeInTheDocument();
  });
});
