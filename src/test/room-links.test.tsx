import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

describe("rooms on Home link to the Campus Map", () => {
  it("tapping a room in Up next opens the map on that room's block and floor, and Back returns Home", async () => {
    const { user } = renderApp({ now: new Date(2026, 2, 2, 8, 0) }); // Monday 08:00, first class in CS-12

    const upNext = screen.getByRole("region", { name: "Up next" });
    await user.click(within(upNext).getByRole("button", { name: "Room CS-12, C-Block" }));

    expect(screen.getByRole("heading", { name: "Campus Map" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^c-block/i })).toHaveAttribute("aria-pressed", "true");
    const sheet = screen.getByRole("dialog", { name: /c-block/i });
    expect(within(sheet).getByRole("tab", { name: /2nd/i })).toHaveAttribute("aria-selected", "true");
    expect(within(sheet).getByText("CS-12").closest("li")).toHaveAttribute("aria-current", "location");

    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByRole("region", { name: "Up next" })).toBeInTheDocument();
  });

  it("searching from the Campus peek opens the map with the room highlighted", async () => {
    const { user } = renderApp();

    const peek = screen.getByRole("region", { name: "Campus" });
    await user.type(within(peek).getByRole("searchbox", { name: /find a room/i }), "b 206{Enter}");

    expect(screen.getByRole("heading", { name: "Campus Map" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^b-block/i })).toHaveAttribute("aria-pressed", "true");
    const sheet = screen.getByRole("dialog", { name: /b-block/i });
    expect(within(sheet).getByText("B-206").closest("li")).toHaveAttribute("aria-current", "location");

    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByRole("region", { name: "Campus" })).toBeInTheDocument();
  });

  it("an unknown room on the Campus peek shows a friendly not-found message and stays on Home", async () => {
    const { user } = renderApp();

    const peek = screen.getByRole("region", { name: "Campus" });
    await user.type(within(peek).getByRole("searchbox", { name: /find a room/i }), "XY-404");
    await user.click(within(peek).getByRole("button", { name: "Find" }));

    expect(within(peek).getByRole("alert")).toHaveTextContent(/no room called “XY-404”/i);
    expect(screen.queryByRole("heading", { name: "Campus Map" })).not.toBeInTheDocument();
  });

  it("the Campus peek's mini-map opens the whole map, and it comes last on Home", async () => {
    const { user, container } = renderApp();

    const sections = [...container.querySelectorAll("[data-section]")].map((s) => s.getAttribute("data-section"));
    expect(sections.at(-1)).toBe("campus-peek");

    await user.click(within(screen.getByRole("region", { name: "Campus" })).getByRole("button", { name: /open campus map/i }));
    expect(screen.getByRole("heading", { name: "Campus Map" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
