import { describe, expect, it } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { renderApp } from "./renderApp";

const main = () => document.querySelector(".app__main")!;
const swipe = (dx: number) => {
  fireEvent.pointerDown(main(), { pointerId: 1, pointerType: "touch", clientX: 200, clientY: 300 });
  fireEvent.pointerUp(main(), { pointerId: 1, pointerType: "touch", clientX: 200 + dx, clientY: 310 });
};
const current = () => screen.getByRole("button", { current: "page" });

describe("shortcuts for everyday users", () => {
  it("N opens Ask; / goes to Discover's search", async () => {
    const { user } = renderApp();
    await user.keyboard("n");
    expect(screen.getByRole("dialog", { name: /ask a question/i })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await user.keyboard("/");
    expect(screen.getByRole("searchbox")).toHaveFocus();
  });

  it("a sideways swipe moves to the next or previous tab; a short one does nothing", () => {
    renderApp();
    swipe(-120);
    expect(current()).toHaveAccessibleName("Discover");
    swipe(-30);
    expect(current()).toHaveAccessibleName("Discover");
    swipe(120);
    expect(current()).toHaveAccessibleName("Home");
  });
});
