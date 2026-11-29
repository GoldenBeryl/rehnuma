import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

/** Open the OS fork() question (answered by Ms. Hira Tariq, 4B) from Discover. */
async function openForkQuestion() {
  const app = renderApp();
  await app.user.click(screen.getByRole("button", { name: "Discover" }));
  await app.user.click(screen.getByRole("button", { name: /fork\(\) program print/i }));
  return app;
}

/** Someone else's question (only those can be reported). */
async function openOthersQuestion() {
  const app = renderApp();
  await app.user.click(screen.getByRole("button", { name: "Discover" }));
  await app.user.click(screen.getByRole("button", { name: /er diagram in assignment 2/i }));
  return app;
}

const answer = () => screen.getByRole("region", { name: "Answer" });

describe("the teacher behind an answer", () => {
  it("shows who answered, their office hours and a personal sign-off", async () => {
    await openForkQuestion();

    expect(within(answer()).getByText("Ms. Hira Tariq")).toBeInTheDocument();
    expect(within(answer()).getByText(/tue 2–4/i)).toBeInTheDocument();
    expect(within(answer()).getByText(/— ms\. hira/i)).toBeInTheDocument();
  });

  it("the office room opens the Campus Map at that room", async () => {
    const { user } = await openForkQuestion();

    await user.click(within(answer()).getByRole("button", { name: /cs-12, c-block/i }));

    expect(screen.getByRole("heading", { name: "Campus Map" })).toBeInTheDocument();
    const sheet = screen.getByRole("dialog", { name: /c-block/i });
    expect(within(sheet).getByRole("listitem", { current: "location" })).toHaveTextContent("CS-12");
  });

  it("Send thanks gives a warm confirmation and remembers it was sent", async () => {
    const { user } = await openForkQuestion();

    await user.click(within(answer()).getByRole("button", { name: "Send thanks" }));

    expect(screen.getByText("Ms. Hira will see your thanks 💜").closest('[role="status"]')).not.toBeNull();
    expect(within(answer()).getByRole("button", { name: /thanks sent/i })).toHaveAttribute("aria-disabled", "true");
  });
});

describe("reactions on an answer", () => {
  it("shows the four reactions with counts; tapping toggles yours", async () => {
    const { user } = await openForkQuestion();
    const group = within(answer()).getByRole("group", { name: /reactions/i });
    const names = within(group)
      .getAllByRole("button")
      .map((b) => b.getAttribute("aria-label"));
    expect(names).toEqual(["Helped, 14 people", "Learned something, 9 people", "Same here, 6 people", "Thanks, 11 people"]);

    const helped = within(group).getByRole("button", { name: "Helped, 14 people" });
    expect(helped).toHaveAttribute("aria-pressed", "false");

    await user.click(helped);
    expect(helped).toHaveAccessibleName("Helped, 15 people. You reacted.");
    expect(helped).toHaveAttribute("aria-pressed", "true");
    expect(helped).toHaveTextContent("15");

    await user.click(helped);
    expect(helped).toHaveAccessibleName("Helped, 14 people");
    expect(helped).toHaveAttribute("aria-pressed", "false");
  });

  it("your reaction is still there after going back and opening the question again", async () => {
    const { user } = await openForkQuestion();
    await user.click(within(answer()).getByRole("button", { name: /^same here/i }));

    await user.click(screen.getByRole("button", { name: "Back" }));
    await user.click(screen.getByRole("button", { name: /fork\(\) program print/i }));

    expect(within(answer()).getByRole("button", { name: "Same here, 7 people. You reacted." })).toBeInTheDocument();
  });
});

describe("you're not alone", () => {
  it("a question says how many classmates wondered the same", async () => {
    await openForkQuestion();
    expect(screen.getByText("11 students in 4B wondered the same")).toBeInTheDocument();
  });
});

describe("reporting a question", () => {
  it("More → Report opens a small form; sending it thanks you and closes", async () => {
    const { user } = await openOthersQuestion();

    const more = screen.getByRole("button", { name: "More" });
    expect(more).toHaveAttribute("aria-expanded", "false");
    await user.click(more);
    await user.click(within(screen.getByRole("menu")).getByRole("menuitem", { name: /report/i }));

    const dialog = screen.getByRole("dialog", { name: "Report this question" });
    const send = within(dialog).getByRole("button", { name: "Send report" });
    expect(send).toBeDisabled();
    const reasons = within(dialog).getByRole("radiogroup", { name: /what's wrong/i });
    expect(within(reasons).getAllByRole("radio").map((r) => r.getAttribute("value"))).toEqual([
      "harassment",
      "misinformation",
      "not-appropriate",
      "other",
    ]);

    await user.click(within(reasons).getByRole("radio", { name: "Misinformation" }));
    await user.type(within(dialog).getByRole("textbox", { name: /anything else/i }), "The count looks off.");
    await user.click(send);

    expect(screen.queryByRole("dialog", { name: "Report this question" })).not.toBeInTheDocument();
    expect(screen.getByText("Report sent. Thanks for keeping Rehnuma kind.")).toBeInTheDocument();
    expect(more).toHaveFocus();
  });

  it("Cancel closes the report without sending", async () => {
    const { user } = await openOthersQuestion();
    await user.click(screen.getByRole("button", { name: "More" }));
    await user.click(screen.getByRole("menuitem", { name: /report/i }));

    await user.click(within(screen.getByRole("dialog", { name: "Report this question" })).getByRole("button", { name: "Cancel" }));

    expect(screen.queryByRole("dialog", { name: "Report this question" })).not.toBeInTheDocument();
    expect(screen.queryByText(/report sent/i)).not.toBeInTheDocument();
  });

  it("Escape closes the More menu and returns focus to its button", async () => {
    const { user } = await openOthersQuestion();
    await user.click(screen.getByRole("button", { name: "More" }));
    expect(screen.getByRole("menuitem", { name: /report/i })).toHaveFocus();

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "More" })).toHaveFocus();
  });
});

describe("teachers on Discover", () => {
  it("tapping a teacher opens a small sheet with their office hours; the room opens the map there", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Discover" }));
    const row = screen.getByRole("list", { name: /verified teachers/i });

    await user.click(within(row).getByRole("button", { name: /hira tariq/i }));

    const sheet = screen.getByRole("dialog", { name: "Ms. Hira Tariq" });
    expect(within(sheet).getByText(/tue 2–4/i)).toBeInTheDocument();
    expect(within(sheet).getByText(/usually replies within a day/i)).toBeInTheDocument();

    await user.click(within(sheet).getByRole("button", { name: /cs-12, c-block/i }));
    expect(screen.getByRole("heading", { name: "Campus Map" })).toBeInTheDocument();
    expect(within(screen.getByRole("dialog", { name: /c-block/i })).getByRole("listitem", { current: "location" })).toHaveTextContent("CS-12");

    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByRole("heading", { level: 1, name: "Discover" })).toBeInTheDocument();
  });
});
