import { afterEach, describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "../App";
import { MONDAY_MORNING, renderApp } from "./renderApp";

const layouts = () => screen.getByRole("radiogroup", { name: "Layout" });
const option = (name: string) => within(layouts()).getByRole("radio", { name: new RegExp(`^${name}`) });

afterEach(() => window.localStorage.clear());

describe("layout switcher", () => {
  it("sits outside the phone and offers three layouts, Paper sheet first and chosen", () => {
    const { container } = renderApp();
    const panel = screen.getByRole("complementary", { name: "Prototype layout" });
    expect(container.querySelector(".phone")).not.toContainElement(panel);

    expect(within(layouts()).getAllByRole("radio").map((r) => r.textContent)).toEqual([
      expect.stringMatching(/^Paper sheet/),
      expect.stringMatching(/^Tinted groups/),
      expect.stringMatching(/^Cards/),
    ]);
    expect(option("Paper sheet")).toHaveAttribute("aria-checked", "true");
  });

  it("switching keeps every Home section in place", async () => {
    const { user } = renderApp();
    for (const name of ["Tinted groups", "Cards", "Paper sheet"]) {
      await user.click(option(name));
      expect(option(name)).toHaveAttribute("aria-checked", "true");
      for (const heading of ["Up next", "Your circles", "For you", "Campus"]) {
        expect(screen.getByRole("heading", { name: heading })).toBeInTheDocument();
      }
    }
  });

  it("1, 2 and 3 switch layouts, but not while typing", async () => {
    const { user } = renderApp();
    await user.keyboard("2");
    expect(option("Tinted groups")).toHaveAttribute("aria-checked", "true");
    await user.keyboard("3");
    expect(option("Cards")).toHaveAttribute("aria-checked", "true");

    await user.type(screen.getByRole("searchbox", { name: "Find a room" }), "1");
    expect(option("Cards")).toHaveAttribute("aria-checked", "true");
  });

  it("remembers the choice for next time", async () => {
    const user = userEvent.setup();
    const first = render(<App now={() => MONDAY_MORNING} latencyMs={0} />);
    await user.click(option("Tinted groups"));
    first.unmount();

    render(<App now={() => MONDAY_MORNING} latencyMs={0} />);
    expect(option("Tinted groups")).toHaveAttribute("aria-checked", "true");
  });
});
