import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";
import { similarQuestions } from "../feed/feed";
import { seedQuestions } from "../data";

async function openAsk() {
  const app = renderApp();
  await app.user.click(screen.getByRole("button", { name: "Ask" }));
  return app;
}
const sheet = () => screen.getByRole("dialog", { name: /ask a question/i });
const questionBox = () => within(sheet()).getByRole("textbox", { name: /your question/i });

describe("Already asked?", () => {
  it("matches drafts to existing questions by their shared words", () => {
    expect(similarQuestions("can i swap my lab machine in CS-12", seedQuestions)[0].id).toBe("q-lab-seat-swap");
    expect(similarQuestions("good morning everyone", seedQuestions)).toEqual([]);
  });

  it("shows similar questions while typing; opening one keeps the draft for later", async () => {
    const { user } = await openAsk();
    await user.click(within(sheet()).getByRole("radio", { name: /class/i }));
    await user.type(questionBox(), "fork program prints hello too many times");

    const similar = within(sheet()).getByRole("region", { name: "Already asked?" });
    await user.click(within(similar).getByRole("button", { name: /fork\(\) program print/i }));
    expect(screen.getByRole("heading", { level: 1, name: /fork\(\) program print/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Back" }));
    await user.click(screen.getByRole("button", { name: "Ask" }));
    expect(questionBox()).toHaveValue("fork program prints hello too many times");
    expect(within(sheet()).getByRole("radio", { name: /class/i })).toBeChecked();
    expect(within(sheet()).getByText("Your draft is still here.")).toBeInTheDocument();
  });
});

describe("the details tip", () => {
  it("shows once a question gets long, and once dismissed stays gone this session", async () => {
    const { user } = await openAsk();
    expect(within(sheet()).queryByRole("note", { name: "Tip" })).not.toBeInTheDocument();

    await user.type(questionBox(), "Is the lab moved this week?");
    const tip = within(sheet()).getByRole("note", { name: "Tip" });
    expect(tip).toHaveTextContent(/which lab, lecture or section/i);

    await user.click(within(tip).getByRole("button", { name: "Dismiss tip" }));
    expect(within(sheet()).queryByRole("note", { name: "Tip" })).not.toBeInTheDocument();
    await user.type(questionBox(), " Anyone know?");
    expect(within(sheet()).queryByRole("note", { name: "Tip" })).not.toBeInTheDocument();
  });

  it("its Add details opens the details field", async () => {
    const { user } = await openAsk();
    await user.type(questionBox(), "Is the lab moved this week?");
    await user.click(within(within(sheet()).getByRole("note", { name: "Tip" })).getByRole("button", { name: "Add details" }));
    expect(within(sheet()).getByRole("textbox", { name: /details/i })).toHaveFocus();
  });
});

describe("your own question", () => {
  async function openMine() {
    const app = renderApp();
    await app.user.click(screen.getByRole("button", { name: "Discover" }));
    await app.user.click(screen.getByRole("button", { name: /swap lab machines/i }));
    await app.user.click(screen.getByRole("button", { name: "More" }));
    return app;
  }

  it("can be edited from More", async () => {
    const { user } = await openMine();
    const menu = screen.getByRole("menu");
    expect(within(menu).getAllByRole("menuitem").map((m) => m.textContent)).toEqual([
      expect.stringMatching(/edit question/i),
      expect.stringMatching(/take back question/i),
    ]);
    await user.click(within(menu).getByRole("menuitem", { name: /edit question/i }));

    const dialog = screen.getByRole("dialog", { name: "Edit your question" });
    const title = within(dialog).getByRole("textbox", { name: "Your question" });
    await user.clear(title);
    await user.type(title, "Can I swap to another machine in CS-12?");
    await user.click(within(dialog).getByRole("button", { name: "Save" }));

    expect(screen.getByRole("heading", { level: 1, name: "Can I swap to another machine in CS-12?" })).toBeInTheDocument();
    expect(screen.getByText("Question updated")).toBeInTheDocument();
  });

  it("can be taken back, after a confirm that defaults to keeping it", async () => {
    const { user } = await openMine();
    await user.click(screen.getByRole("menuitem", { name: /take back question/i }));

    const confirm = screen.getByRole("alertdialog", { name: "Take back your question?" });
    expect(within(confirm).getByRole("button", { name: "Keep it" })).toHaveFocus();
    await user.click(within(confirm).getByRole("button", { name: "Take back" }));

    expect(screen.getByRole("heading", { level: 1, name: "Discover" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /swap lab machines/i })).not.toBeInTheDocument();
    expect(screen.getByText("Your question is taken back")).toBeInTheDocument();
  });

  it("someone else's question only offers Report", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Discover" }));
    await user.click(screen.getByRole("button", { name: /db project groups/i }));
    await user.click(screen.getByRole("button", { name: "More" }));
    expect(within(screen.getByRole("menu")).getAllByRole("menuitem").map((m) => m.textContent)).toEqual([expect.stringMatching(/report/i)]);
  });
});
