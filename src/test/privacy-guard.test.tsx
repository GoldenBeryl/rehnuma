import { describe, expect, it } from "vitest";
import { fireEvent, screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";
import { identifyingDetails } from "../feed/privacy";

const sheet = () => screen.getByRole("dialog", { name: /ask a question/i });
const box = () => within(sheet()).getByRole("textbox", { name: /your question/i });

async function draftAnonymous(text: string) {
  const app = renderApp();
  await app.user.click(screen.getByRole("button", { name: "Ask" }));
  await app.user.click(within(sheet()).getByRole("radio", { name: /room/i }));
  await app.user.click(within(sheet()).getByRole("switch", { name: /ask anonymously/i }));
  await app.user.type(box(), text);
  await app.user.click(within(sheet()).getByRole("button", { name: "Post" }));
  return app;
}

describe("privacy guard", () => {
  it("spots roll numbers, phone numbers, emails and the student's name", () => {
    expect(identifyingDetails("I'm 22L-6123 in 4B")).toEqual(["a roll number (22L-6123)"]);
    expect(identifyingDetails("call 0312 3456789")).toEqual(["a phone number (0312 3456789)"]);
    expect(identifyingDetails("mail me at a.k@gmail.com")).toEqual(["an email address (a.k@gmail.com)"]);
    expect(identifyingDetails("Abdullah here, quick one")).toEqual(["your name (Abdullah)"]);
    expect(identifyingDetails("Is the lab open on Friday?")).toEqual([]);
  });

  it("an anonymous question that names you asks first; Edit it goes back to the field", async () => {
    const { user } = await draftAnonymous("I'm 22L-6123, can I swap lab seats?");
    const confirm = screen.getByRole("alertdialog", { name: "This might identify you" });
    expect(confirm).toHaveAccessibleDescription("You're asking anonymously, but it mentions a roll number (22L-6123).");
    expect(within(confirm).getByRole("button", { name: "Edit it" })).toHaveFocus();

    await user.click(within(confirm).getByRole("button", { name: "Edit it" }));
    expect(box()).toHaveFocus();
    expect(sheet()).toBeInTheDocument();
  });

  it("Post anyway posts it", async () => {
    const { user } = await draftAnonymous("I'm 22L-6123, can I swap lab seats?");
    await user.click(screen.getByRole("button", { name: "Post anyway" }));
    expect(await screen.findByText(/posted to room/i)).toBeInTheDocument();
  });

  it("asking by name never warns", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Ask" }));
    await user.click(within(sheet()).getByRole("radio", { name: /room/i }));
    await user.type(box(), "I'm 22L-6123, can I swap lab seats?");
    await user.click(within(sheet()).getByRole("button", { name: "Post" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });
});

describe("character counter", () => {
  it("appears only near the limit", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Ask" }));
    expect(within(sheet()).queryByText(/characters left/)).not.toBeInTheDocument();
    fireEvent.change(box(), { target: { value: "a".repeat(250) } });
    expect(within(sheet()).getByText("30 characters left")).toBeInTheDocument();
    fireEvent.change(box(), { target: { value: "a".repeat(280) } });
    expect(within(sheet()).getByText(/that's the limit/i)).toBeInTheDocument();
  });
});
