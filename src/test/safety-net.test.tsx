import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

const mood = (name: string) => screen.getByRole("radio", { name });
const note = () => screen.queryByRole("note", { name: "A gentle note" });

describe("the overwhelmed safety net", () => {
  it("after the third heavy day in a row, a calm note points to the advisor's office hours", async () => {
    const { user } = renderApp();
    expect(note()).not.toBeInTheDocument();

    await user.click(mood("Overwhelmed"));

    expect(note()).toHaveTextContent("Three heavy days in a row. You don't have to carry it alone.");
    expect(note()).toHaveTextContent(/mon–thu 11–1/i);
  });

  it("its room opens the map at Student Affairs", async () => {
    const { user } = renderApp();
    await user.click(mood("Overwhelmed"));
    await user.click(within(note()!).getByRole("button", { name: /student affairs, a-block/i }));

    expect(screen.getByRole("heading", { name: "Campus Map" })).toBeInTheDocument();
    expect(within(screen.getByRole("dialog", { name: /a-block/i })).getByRole("listitem", { current: "location" })).toHaveTextContent(
      "Student Affairs",
    );
  });

  it("Not now sets it aside for today", async () => {
    const { user, unmount } = renderApp();
    await user.click(mood("Overwhelmed"));
    await user.click(within(note()!).getByRole("button", { name: "Not now" }));
    expect(note()).not.toBeInTheDocument();

    unmount();
    renderApp();
    expect(mood("Overwhelmed")).toHaveAttribute("aria-checked", "true");
    expect(note()).not.toBeInTheDocument();
  });

  it("other moods don't show it", async () => {
    const { user } = renderApp();
    await user.click(mood("Calm"));
    expect(note()).not.toBeInTheDocument();
  });
});
