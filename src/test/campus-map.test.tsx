import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

/** Render the app with the Campus Map open on top of Home. */
const renderMap = (select = {}) => renderApp({ nav: { stack: [{ screen: "map" }], map: { blockId: null, floor: null, roomId: null, ...select } } });

describe("campus map", () => {
  it("tapping a block opens its floor sheet on the ground floor", async () => {
    const { user } = renderMap();

    await user.click(screen.getByRole("button", { name: /^c-block/i }));

    const sheet = screen.getByRole("dialog", { name: /c-block/i });
    expect(within(sheet).getByRole("tab", { name: /ground/i })).toHaveAttribute("aria-selected", "true");
    expect(within(sheet).getByRole("tabpanel")).toHaveTextContent(/auditorium/i);

    await user.click(within(sheet).getByRole("tab", { name: /2nd/i }));
    expect(within(sheet).getByRole("tabpanel")).toHaveTextContent("CS-12");
  });

  it("searching a room highlights its block and selects its floor, forgiving case and spacing", async () => {
    const { user } = renderMap();

    await user.type(screen.getByRole("searchbox", { name: /find a room/i }), "cs12{Enter}");

    expect(screen.getByRole("button", { name: /^c-block/i })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /^d-block/i })).toHaveAttribute("aria-pressed", "false");
    const sheet = screen.getByRole("dialog", { name: /c-block/i });
    expect(within(sheet).getByRole("tab", { name: /2nd/i })).toHaveAttribute("aria-selected", "true");
    expect(within(sheet).getByRole("listitem", { current: "location" })).toHaveTextContent("CS-12");
    expect(screen.getByRole("status")).toHaveTextContent(/cs-12 is in c-block, 2nd floor/i);
  });

  it("an unknown room shows a friendly not-found message and selects nothing", async () => {
    const { user } = renderMap();

    await user.type(screen.getByRole("searchbox", { name: /find a room/i }), "XY-404");
    await user.click(screen.getByRole("button", { name: "Find" }));

    expect(screen.getByRole("status")).toHaveTextContent(/no room called “XY-404”/i);
    expect(within(screen.getByRole("status")).getByText("I can't find that one.")).toBeInTheDocument(); // the mascot's bubble
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens already selected from a deep link, and Back returns to Home", async () => {
    const { user } = renderMap({ blockId: "E", floor: 1, roomId: null });

    const sheet = screen.getByRole("dialog", { name: /e-block/i });
    expect(within(sheet).getByRole("tab", { name: /1st/i })).toHaveAttribute("aria-selected", "true");

    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByRole("heading", { name: /salam, abdullah/i })).toBeInTheDocument();
  });

  it("is usable by keyboard: Tab to a block, Enter opens it, arrows change floor, Escape closes", async () => {
    const { user } = renderMap();
    const blockA = screen.getByRole("button", { name: /a-block, admin/i });
    const blockB = screen.getByRole("button", { name: /b-block, civil/i });

    blockA.focus();
    await user.tab();
    expect(blockB).toHaveFocus();
    await user.keyboard("{Enter}");
    const sheet = screen.getByRole("dialog", { name: /b-block/i });
    expect(within(sheet).getByRole("tab", { name: /ground/i })).toHaveAttribute("aria-selected", "true");

    within(sheet).getByRole("tab", { name: /ground/i }).focus();
    await user.keyboard("{ArrowRight}");
    expect(within(sheet).getByRole("tab", { name: /1st/i })).toHaveAttribute("aria-selected", "true");
    expect(within(sheet).getByRole("tab", { name: /1st/i })).toHaveFocus();
    expect(within(sheet).getByRole("tabpanel")).toHaveTextContent("CE-6");

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(blockB).toHaveFocus();
  });

  it("labels every block and the main landmarks for screen readers", () => {
    renderMap();
    for (const name of [/a-block, admin/i, /b-block, civil/i, /c-block, cs dept/i, /d-block, electrical/i, /e-block, library/i, /f-block, new building/i])
      expect(screen.getByRole("button", { name })).toBeInTheDocument();
    for (const name of [/gate 5/i, /gate 3/i, /masjid/i, /cricket ground/i, /futsal/i, /basketball/i, /badminton/i, /car parking/i, /cafe/i])
      expect(screen.getByRole("img", { name })).toBeInTheDocument();
  });
});
