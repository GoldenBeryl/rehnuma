import { describe, expect, it } from "vitest";
import { fireEvent, screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

async function openAsk() {
  const app = renderApp();
  await app.user.click(screen.getByRole("button", { name: "Ask" }));
  return { ...app, sheet: screen.getByRole("dialog", { name: /ask a question/i }) };
}

/** The brief confirmation (after a short "Posting…") is announced politely (Home also has its own status region, the mood card). */
async function expectPostedMessage(text: string) {
  expect((await screen.findByText(text)).closest('[role="status"]')).not.toBeNull();
}

describe("Ask sheet", () => {
  it("Post is never a dead button: pressed too early, it says what's missing and moves focus there", async () => {
    const { user, sheet } = await openAsk();
    const post = within(sheet).getByRole("button", { name: "Post" });
    expect(post).toBeEnabled();
    expect(within(sheet).getByText("Next: pick who should answer")).toBeInTheDocument();

    await user.click(post);
    const alerts = within(sheet).getAllByRole("alert");
    expect(alerts.map((a) => a.textContent)).toEqual([expect.stringMatching(/pick who should answer/i), expect.stringMatching(/write your question first/i)]);
    expect(within(sheet).getByRole("radio", { name: /advisory/i })).toHaveFocus();
    expect(screen.getByRole("dialog", { name: /ask a question/i })).toBeInTheDocument();

    await user.click(within(sheet).getByRole("radio", { name: /class/i }));
    expect(within(sheet).getByText("Next: write your question")).toBeInTheDocument();
    await user.click(post);
    const box = within(sheet).getByRole("textbox", { name: /your question/i });
    expect(within(sheet).getByRole("alert")).toHaveTextContent(/write your question first/i);
    expect(box).toHaveFocus();
    expect(box).toHaveAttribute("aria-invalid", "true");

    await user.type(box, "Is the OS quiz moved?");
    expect(within(sheet).queryByRole("alert")).not.toBeInTheDocument();
    expect(within(sheet).queryByText(/^Next:/)).not.toBeInTheDocument();
  });

  it("whitespace alone doesn't count as a question", async () => {
    const { user, sheet } = await openAsk();
    await user.click(within(sheet).getByRole("radio", { name: /class/i }));
    await user.type(within(sheet).getByRole("textbox", { name: /your question/i }), "   ");

    await user.click(within(sheet).getByRole("button", { name: "Post" }));

    expect(within(sheet).getByRole("alert")).toHaveTextContent(/write your question first/i);
    expect(screen.getByRole("dialog", { name: /ask a question/i })).toBeInTheDocument();
  });

  it("posting closes the sheet, says where it went, and puts the question first in the feed as Unanswered", async () => {
    const { user, sheet } = await openAsk();
    await user.click(within(sheet).getByRole("radio", { name: /class/i }));
    await user.type(within(sheet).getByRole("textbox", { name: /your question/i }), "Is the OS lab on Friday moved to CS-14?");

    await user.click(within(sheet).getByRole("button", { name: "Post" }));

    await expectPostedMessage("Posted to Class");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /, abdullah$/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Discover" }));
    const first = within(screen.getByRole("list", { name: /questions/i })).getAllByRole("listitem")[0];
    expect(within(first).getByRole("button", { name: /is the os lab on friday moved to cs-14\?/i })).toBeInTheDocument();
    expect(within(first).getByText("Class")).toBeInTheDocument();
    expect(within(first).getByText(/waiting for an answer/i)).toBeInTheDocument();

    await user.click(within(first).getByRole("button"));
    expect(screen.getByRole("heading", { name: /is the os lab on friday moved/i, level: 1 })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Answer" })).toHaveTextContent(/waiting for an answer/i);
    expect(screen.getByText(/abdullah khan/i)).toBeInTheDocument();
  });

  it("posting from Discover keeps the student on Discover", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Discover" }));
    await user.click(screen.getByRole("button", { name: "Ask" }));
    const sheet = screen.getByRole("dialog", { name: /ask a question/i });
    await user.click(within(sheet).getByRole("radio", { name: /advisory/i }));
    await user.type(within(sheet).getByRole("textbox", { name: /your question/i }), "How do I plan a lighter semester?");

    await user.click(within(sheet).getByRole("button", { name: "Post" }));

    await expectPostedMessage("Posted to Advisory");
    expect(screen.getByRole("heading", { name: "Discover", level: 1 })).toBeInTheDocument();
    const first = within(screen.getByRole("list", { name: /questions/i })).getAllByRole("listitem")[0];
    expect(within(first).getByRole("button", { name: /lighter semester/i })).toBeInTheDocument();
  });

  it("asking anonymously shows the placeholder name instead of Abdullah, in the sheet and on the posted question", async () => {
    const { user, sheet } = await openAsk();
    const anonymous = within(sheet).getByRole("switch", { name: /ask anonymously/i });
    expect(anonymous).not.toBeChecked();
    expect(within(sheet).getByText(/posting as abdullah khan/i)).toBeInTheDocument();

    await user.click(anonymous);
    expect(anonymous).toBeChecked();
    expect(within(sheet).getByText(/posting as anonymous student/i)).toBeInTheDocument();
    expect(within(sheet).queryByText(/abdullah/i)).not.toBeInTheDocument();

    await user.click(within(sheet).getByRole("radio", { name: /room/i }));
    await user.type(within(sheet).getByRole("textbox", { name: /your question/i }), "Is it normal to feel lost in week 3?");
    await user.click(within(sheet).getByRole("button", { name: "Post" }));
    await expectPostedMessage("Posted to Room");

    await user.click(screen.getByRole("button", { name: "Discover" }));
    await user.click(screen.getByRole("button", { name: /feel lost in week 3/i }));
    expect(screen.getByText(/anonymous student/i)).toBeInTheDocument();
    expect(screen.queryByText(/abdullah khan/i)).not.toBeInTheDocument();
  });

  it("moves focus into the sheet on open and back to the Ask tab on close", async () => {
    const { user, sheet } = await openAsk();
    expect(sheet.contains(document.activeElement)).toBe(true);

    await user.click(within(sheet).getByRole("button", { name: /close/i }));

    expect(screen.getByRole("button", { name: "Ask" })).toHaveFocus();
  });

  it("tapping outside the sheet closes it and leaves the student where they were", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Discover" }));
    await user.click(screen.getByRole("button", { name: "Ask" }));

    // The dimmed area outside the sheet is a pointer-only "Dismiss" control (not in the Tab order;
    // keyboard users have Close and Escape, and aria-modal keeps screen readers inside the sheet).
    const outside = screen.getByRole("button", { name: "Dismiss Ask a question" });
    expect(outside).toHaveAttribute("tabindex", "-1");
    await user.click(outside);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Discover", level: 1 })).toBeInTheDocument();
  });

  it("swiping the sheet down closes it; a small drag springs back", async () => {
    const { sheet } = await openAsk();
    const handle = within(sheet).getByRole("heading", { name: /ask a question/i });

    fireEvent.pointerDown(handle, { pointerId: 1, clientY: 300 });
    fireEvent.pointerMove(handle, { pointerId: 1, clientY: 330 });
    fireEvent.pointerUp(handle, { pointerId: 1, clientY: 330 });
    expect(screen.getByRole("dialog", { name: /ask a question/i })).toBeInTheDocument();

    fireEvent.pointerDown(handle, { pointerId: 1, clientY: 300 });
    fireEvent.pointerMove(handle, { pointerId: 1, clientY: 420 });
    fireEvent.pointerUp(handle, { pointerId: 1, clientY: 420 });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /, abdullah$/i })).toBeInTheDocument();
  });
});
