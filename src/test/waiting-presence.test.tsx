import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

async function openFromDiscover(title: RegExp) {
  const app = renderApp();
  await app.user.click(screen.getByRole("button", { name: "Discover" }));
  await app.user.click(screen.getByRole("button", { name: title }));
  return app;
}
const answer = () => screen.getByRole("region", { name: "Answer" });

describe("someone is there while you wait", () => {
  it("shows who has seen a question and that they are writing an answer", async () => {
    await openFromDiscover(/db project groups/i);
    expect(within(answer()).getByText(/waiting for an answer/i)).toBeInTheDocument();
    expect(within(answer()).getByText(/seen by mr\. usman raza/i)).toBeInTheDocument();
    expect(within(answer()).getByText("Mr. Usman is writing an answer")).toBeInTheDocument();
  });

  it("the feed card says a teacher is writing", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Discover" }));
    expect(screen.getByRole("button", { name: /db project groups/i })).toHaveAccessibleDescription(/mr\. usman is writing/i);
  });

  it("a question no teacher has opened yet says so", async () => {
    await openFromDiscover(/quiet room to study/i);
    expect(within(answer()).getByText(/not seen yet/i)).toBeInTheDocument();
  });
});

describe("nudging gently", () => {
  it("your own question, unanswered for over a day, can be nudged once", async () => {
    const { user } = await openFromDiscover(/swap lab machines/i);

    await user.click(within(answer()).getByRole("button", { name: "Nudge gently" }));

    expect(screen.getByText("We'll send Room teachers one quiet reminder.")).toBeInTheDocument();
    expect(within(answer()).getByRole("button", { name: /nudged/i })).toHaveAttribute("aria-disabled", "true");
  });

  it("other people's questions can't be nudged", async () => {
    await openFromDiscover(/past sessional papers/i);
    expect(within(answer()).queryByRole("button", { name: /nudge/i })).not.toBeInTheDocument();
  });
});
