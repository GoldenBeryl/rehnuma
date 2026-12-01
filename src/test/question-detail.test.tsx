import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

const filters = () => screen.getByRole("group", { name: /filter questions/i });

describe("question detail", () => {
  it("shows the question, its level mascot, the verified teacher's answer and replies", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Discover" }));

    await user.click(screen.getByRole("button", { name: /fork\(\) program print/i }));

    expect(screen.getByRole("heading", { level: 1, name: /fork\(\) program print 'hello' eight times/i })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /^class level$/i })).toBeInTheDocument();
    const answer = screen.getByRole("region", { name: /answer/i });
    expect(within(answer).getByText("Ms. Hira Tariq")).toBeInTheDocument();
    expect(within(answer).getByText(/verified teacher/i)).toBeInTheDocument();
    expect(within(answer).getByText(/three forks give 2³ = 8 processes/i)).toBeInTheDocument();
    const replies = screen.getByRole("region", { name: /replies/i });
    expect(within(replies).getByText(/tree drawing trick/i)).toBeInTheDocument();
  });

  it("an unanswered question says it is waiting for an answer", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Discover" }));

    await user.click(screen.getByRole("button", { name: /db project groups/i }));

    expect(screen.getByRole("heading", { level: 1, name: /db project groups/i })).toBeInTheDocument();
    expect(screen.getByText(/waiting for an answer/i)).toBeInTheDocument();
    expect(screen.queryByText(/verified teacher/i)).not.toBeInTheDocument();
  });

  it("Back returns to Discover with the same filter still selected", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Discover" }));
    await user.click(within(filters()).getByRole("button", { name: "Class" }));
    await user.click(within(filters()).getByRole("button", { name: "Answered" }));

    await user.click(screen.getByRole("button", { name: /weak entities/i }));
    await user.click(screen.getByRole("button", { name: /back/i }));

    expect(screen.getByRole("heading", { level: 1, name: "Discover" })).toBeInTheDocument();
    expect(within(filters()).getByRole("button", { name: "Class" })).toHaveAttribute("aria-pressed", "true");
    expect(within(filters()).getByRole("button", { name: "Answered" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /weak entities/i })).toBeInTheDocument();
  });
});
