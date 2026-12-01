import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

const yourQuestions = () => screen.getByRole("heading", { level: 1, name: "Your questions" });
const itemFor = (title: RegExp) => screen.getByRole("button", { name: title }).closest("li")!;

async function openYourQuestions(user: ReturnType<typeof renderApp>["user"]) {
  await user.click(screen.getByRole("button", { name: "Profile" }));
  await user.click(screen.getByRole("button", { name: "See all your questions" }));
}

describe("Profile → See all your questions", () => {
  it("lists every question you asked, with answers and reactions, and opens one", async () => {
    const { user } = renderApp();
    await openYourQuestions(user);

    expect(yourQuestions()).toHaveFocus();
    expect(screen.getByText(/3 asked · 2 answered · \d+ reactions/)).toBeInTheDocument();

    const answered = itemFor(/fork\(\) program/i);
    expect(answered).toHaveTextContent(/answered by/i);
    expect(within(answered).getByRole("list", { name: "Reactions to the answer" })).toHaveTextContent(/helped/i);

    const waiting = itemFor(/swap lab machines/i);
    expect(waiting).toHaveTextContent(/reactions show once it's answered/i);

    await user.click(screen.getByRole("button", { name: /swap lab machines/i }));
    expect(screen.getByRole("heading", { level: 1, name: /swap lab machines/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(yourQuestions()).toBeInTheDocument();
  });

  it("your own reaction is marked in the tally", async () => {
    const { user } = renderApp();
    await openYourQuestions(user);
    await user.click(screen.getByRole("button", { name: /fork\(\) program/i }));
    await user.click(screen.getByRole("button", { name: /^helped/i }));
    await user.click(screen.getByRole("button", { name: "Back" }));

    const reacts = within(itemFor(/fork\(\) program/i)).getByRole("list", { name: "Reactions to the answer" });
    expect(within(reacts).getByText(/helped/i).closest("li")).toHaveAttribute("data-mine");
  });

  it("a question you post shows up at the top", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Ask" }));
    const sheet = screen.getByRole("dialog", { name: /ask a question/i });
    await user.click(within(sheet).getByRole("radio", { name: /advisory/i }));
    await user.type(within(sheet).getByRole("textbox", { name: /your question/i }), "How do I plan a lighter semester?");
    await user.click(within(sheet).getByRole("button", { name: "Post" }));
    await screen.findByText("Posted to Advisory");

    await openYourQuestions(user);
    expect(screen.getByText(/4 asked/)).toBeInTheDocument();
    const first = within(screen.getAllByRole("listitem")[0]).getAllByRole("button")[0];
    expect(first).toHaveAccessibleName(/lighter semester/i);
  });
});
