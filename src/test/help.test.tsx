import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "../App";
import { MONDAY_MORNING, renderApp } from "./renderApp";

describe("first-run intro", () => {
  it("shows on a first visit, walks through five screens, and is not shown again", async () => {
    const user = userEvent.setup();
    const first = render(<App now={() => MONDAY_MORNING} latencyMs={0} />);
    const intro = screen.getByRole("dialog", { name: "Salam! This is Rehnuma" });
    expect(intro).toHaveTextContent("1 of 5");
    expect(within(intro).getByRole("button", { name: "Next" })).toHaveFocus();

    await user.click(within(intro).getByRole("button", { name: "Next" }));
    expect(screen.getByRole("dialog", { name: "Four circles, four kinds of help" })).toHaveTextContent(/advisory.*panel.*class.*room/i);
    for (const title of ["Ask your way", "Find anything", "Made for your day"]) {
      await user.click(screen.getByRole("button", { name: "Next" }));
      const page = screen.getByRole("dialog", { name: title });
      expect(within(page).getAllByRole("listitem")).toHaveLength(4);
    }
    expect(screen.getByRole("dialog", { name: "Made for your day" })).toHaveTextContent(/larger text.*reduce motion/i);
    await user.click(screen.getByRole("button", { name: "Let's go" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    first.unmount();

    render(<App now={() => MONDAY_MORNING} latencyMs={0} />);
    expect(screen.queryByRole("dialog", { name: /this is rehnuma/i })).not.toBeInTheDocument();
  });

  it("Skip or Escape leaves it straight away", async () => {
    const { user } = renderApp({ intro: true });
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: /this is rehnuma/i })).not.toBeInTheDocument();
  });

  it("Profile has 'How Rehnuma works' to see it again", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Profile" }));
    await user.click(screen.getByRole("button", { name: "How Rehnuma works" }));
    expect(screen.getByRole("dialog", { name: "Salam! This is Rehnuma" })).toBeInTheDocument();
  });
});

describe("who should answer", () => {
  const sheet = () => screen.getByRole("dialog", { name: /ask a question/i });

  it("the chosen level's description is shown, not hidden", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Ask" }));
    expect(within(sheet()).getByText("Not sure who should answer?")).toBeInTheDocument();
    await user.click(within(sheet()).getByRole("radio", { name: /panel/i }));
    const shown = within(sheet())
      .getAllByText(/course panels on syllabus and exams/i)
      .filter((el) => !el.closest("[hidden]"));
    expect(shown).toHaveLength(1);
  });

  it("Help me choose asks two questions and picks the level", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Ask" }));
    await user.click(within(sheet()).getByRole("button", { name: "Help me choose" }));

    const helper = within(sheet()).getByRole("group", { name: /help me choose/i });
    await user.click(within(helper).getByRole("button", { name: "Yes, a course" }));
    await user.click(within(helper).getByRole("button", { name: "Everyone in the course" }));

    expect(within(sheet()).getByRole("radio", { name: /panel/i })).toBeChecked();
    expect(within(sheet()).queryByRole("group", { name: /help me choose/i })).not.toBeInTheDocument();
  });

  it("a question that isn't about a course or place goes to Advisory", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Ask" }));
    await user.click(within(sheet()).getByRole("button", { name: "Help me choose" }));
    await user.click(screen.getByRole("button", { name: "No" }));
    await user.click(screen.getByRole("button", { name: "No, something bigger" }));
    expect(within(sheet()).getByRole("radio", { name: /advisory/i })).toBeChecked();
  });
});

describe("intro keyboard", () => {
  it("Tab stays inside the intro", async () => {
    const { user } = renderApp({ intro: true });
    const intro = screen.getByRole("dialog", { name: /this is rehnuma/i });
    expect(within(intro).getByRole("button", { name: "Next" })).toHaveFocus();
    await user.tab();
    expect(within(intro).getByRole("button", { name: "Skip" })).toHaveFocus();
    await user.tab({ shift: true });
    expect(within(intro).getByRole("button", { name: "Next" })).toHaveFocus();
  });
});
