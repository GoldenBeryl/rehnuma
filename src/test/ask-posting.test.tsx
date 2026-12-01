import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

async function openAsk(app = renderApp()) {
  await app.user.click(screen.getByRole("button", { name: "Ask" }));
  return { ...app, sheet: screen.getByRole("dialog", { name: /ask a question/i }) };
}

async function write(user: ReturnType<typeof renderApp>["user"], sheet: HTMLElement, level: RegExp, text: string) {
  await user.click(within(sheet).getByRole("radio", { name: level }));
  await user.type(within(sheet).getByRole("textbox", { name: /your question/i }), text);
}

const toast = () => screen.getByText(/posted to/i).closest<HTMLElement>('[role="status"]')!;

describe("posting a question", () => {
  it("Post shows a short busy state, then the question lands and the sheet closes", async () => {
    const { user, sheet } = await openAsk();
    await write(user, sheet, /class/i, "Is the OS lab on Friday moved?");

    await user.click(within(sheet).getByRole("button", { name: "Post" }));

    const busy = within(sheet).getByRole("button", { name: /posting…/i });
    expect(busy).toBeDisabled();
    expect(busy).toHaveAttribute("aria-busy", "true");

    expect(await screen.findByText("Posted to Class")).toBeInTheDocument();
    expect(screen.queryByRole("dialog", { name: /ask a question/i })).not.toBeInTheDocument();
  });

  it("the first question of the session gets a warmer toast; the next one is plain", async () => {
    const app = renderApp();
    let { sheet } = await openAsk(app);
    await write(app.user, sheet, /class/i, "First one, is this how it works?");
    await app.user.click(within(sheet).getByRole("button", { name: "Post" }));
    await screen.findByText("Posted to Class");
    expect(toast()).toHaveTextContent(/your first question/i);

    ({ sheet } = await openAsk(app));
    await write(app.user, sheet, /advisory/i, "And a second one?");
    await app.user.click(within(sheet).getByRole("button", { name: "Post" }));
    await screen.findByText("Posted to Advisory");
    expect(toast()).not.toHaveTextContent(/first question/i);
  });

  it("Undo in the toast takes the question back out of the feed", async () => {
    const { user, sheet } = await openAsk();
    await write(user, sheet, /room/i, "Oops, wrong level for this one");
    await user.click(within(sheet).getByRole("button", { name: "Post" }));
    await screen.findByText("Posted to Room");

    await user.click(within(toast()).getByRole("button", { name: "Undo" }));

    expect(screen.getByText(/taken back/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Discover" }));
    expect(screen.queryByRole("button", { name: /wrong level for this one/i })).not.toBeInTheDocument();
  });
});

describe("closing the Ask sheet with something written", () => {
  it("asks before discarding; Keep editing goes back with the text intact", async () => {
    const { user, sheet } = await openAsk();
    await user.type(within(sheet).getByRole("textbox", { name: /your question/i }), "Half a thought");

    await user.click(within(sheet).getByRole("button", { name: "Close" }));

    const confirm = screen.getByRole("alertdialog", { name: "Discard your question?" });
    const keep = within(confirm).getByRole("button", { name: "Keep editing" });
    expect(keep).toHaveFocus();

    await user.click(keep);
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(within(sheet).getByRole("textbox", { name: /your question/i })).toHaveValue("Half a thought");
  });

  it("Escape in the confirm keeps editing; Tab stays inside it", async () => {
    const { user, sheet } = await openAsk();
    await user.type(within(sheet).getByRole("textbox", { name: /your question/i }), "Half a thought");
    await user.keyboard("{Escape}");
    const confirm = screen.getByRole("alertdialog", { name: "Discard your question?" });

    await user.tab();
    expect(within(confirm).getByRole("button", { name: "Discard" })).toHaveFocus();
    await user.tab();
    expect(within(confirm).getByRole("button", { name: "Keep editing" })).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: /ask a question/i })).toBeInTheDocument();
  });

  it("Discard closes the sheet and returns focus to the Ask tab; an empty sheet just closes", async () => {
    const { user, sheet } = await openAsk();
    await user.type(within(sheet).getByRole("textbox", { name: /your question/i }), "Never mind");
    await user.click(within(sheet).getByRole("button", { name: "Close" }));

    await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Discard" }));

    expect(screen.queryByRole("dialog", { name: /ask a question/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ask" })).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "Ask" }));
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("dialog", { name: /ask a question/i })).not.toBeInTheDocument();
  });

  it("an optional course tag goes with the question", async () => {
    const { user, sheet } = await openAsk();
    await write(user, sheet, /class/i, "Is the OS lab on Friday moved?");
    await user.click(within(sheet).getByRole("button", { name: "Operating Systems" }));
    expect(within(sheet).getByRole("button", { name: "Operating Systems" })).toHaveAttribute("aria-pressed", "true");
    await user.click(within(sheet).getByRole("button", { name: "Post" }));
    await screen.findByText("Posted to Class");
    await user.click(screen.getByRole("button", { name: "Discover" }));
    const first = within(screen.getByRole("list", { name: "Questions" })).getAllByRole("listitem")[0];
    expect(first).toHaveTextContent("Is the OS lab on Friday moved?");
    expect(first).toHaveTextContent("Operating Systems");
  });
});
