import { afterEach, describe, expect, it, vi } from "vitest";
import { act, screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

/** Render the app with the Campus Map open on top of Home. */
const renderMap = (select = {}) => renderApp({ nav: { stack: [{ screen: "map" }], map: { blockId: null, floor: null, roomId: null, ...select } } });
const directions = () => screen.getByRole("region", { name: "Directions" });

describe("you are here and compass", () => {
  it("starts you at Gate 5, and selecting a block says how far and which way it is", async () => {
    const { user } = renderMap();

    expect(screen.getByRole("button", { name: /you are here.*gate 5/i })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Directions" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^c-block/i }));

    expect(directions()).toHaveTextContent("C-Block · ~100 m · north-east");
  });

  it("dragging the dot changes the readout, and doesn't pan or select anything", async () => {
    const { user } = renderMap({ blockId: "C", floor: 0, roomId: null });
    expect(directions()).toHaveTextContent("C-Block · ~100 m · north-east");
    const dot = screen.getByRole("button", { name: /you are here/i });

    // Drag 70 px to the right: about 58 m east, so C-Block is now nearly due north.
    await user.pointer([
      { keys: "[MouseLeft>]", target: dot, coords: { clientX: 100, clientY: 100 } },
      { target: dot, coords: { clientX: 140, clientY: 100 } },
      { target: dot, coords: { clientX: 170, clientY: 100 } },
      { keys: "[/MouseLeft]", target: dot },
    ]);

    expect(directions()).toHaveTextContent(/C-Block · ~\d+ m · north$/);
    expect(screen.getByRole("button", { name: "You are here" })).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: /c-block/i })).toBeInTheDocument();
  });

  it("the dot also moves with the arrow keys", async () => {
    const { user } = renderMap({ blockId: "C", floor: 0, roomId: null });
    screen.getByRole("button", { name: /you are here/i }).focus();

    await user.keyboard("{Shift>}{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}{/Shift}");

    expect(directions()).toHaveTextContent("C-Block · ~60 m · east");
  });

  it("names the room as well as the block when a room is selected", async () => {
    const { user } = renderMap();
    await user.type(screen.getByRole("searchbox", { name: /find a room/i }), "cs12{Enter}");
    expect(directions()).toHaveTextContent("CS-12, C-Block · ~100 m · north-east");
  });

  it("a deep link with only a room (as Up next sends) selects its block and floor and shows the readout", () => {
    renderMap({ roomId: "CS-12" });

    const sheet = screen.getByRole("dialog", { name: /c-block/i });
    expect(within(sheet).getByRole("tab", { name: /2nd/i })).toHaveAttribute("aria-selected", "true");
    expect(directions()).toHaveTextContent("CS-12, C-Block · ~100 m · north-east");
  });

  it("closing the sheet hides the readout and the compass goes back to showing north", async () => {
    const { user } = renderMap({ blockId: "C", floor: 0, roomId: null });
    expect(screen.getByRole("img", { name: /compass/i })).toHaveAccessibleName(/c-block is north-east of you/i);

    await user.click(screen.getByRole("button", { name: "Close C-Block" }));

    expect(screen.queryByRole("region", { name: "Directions" })).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: /compass/i })).toHaveAccessibleName("Compass: north is up");
  });
});

describe("device compass", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("without DeviceOrientation there is no Enable compass button, no errors, and the map is north-up", async () => {
    vi.stubGlobal("DeviceOrientationEvent", undefined);
    const errors = vi.spyOn(console, "error");
    const { user } = renderMap();

    expect(screen.queryByRole("button", { name: /enable compass/i })).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: /compass/i })).toHaveAccessibleName("Compass: north is up");
    await user.click(screen.getByRole("button", { name: /^c-block/i }));
    expect(directions()).toHaveTextContent("north-east");
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });

  it("on iOS, asks permission only on the tap; if denied it stays north-up and says so", async () => {
    const requestPermission = vi.fn(async () => "denied");
    vi.stubGlobal("DeviceOrientationEvent", Object.assign(class extends Event {}, { requestPermission }));
    const { user } = renderMap();

    expect(requestPermission).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Enable compass" }));

    expect(requestPermission).toHaveBeenCalledOnce();
    expect(await screen.findByRole("note")).toHaveTextContent(/compass not allowed · north-up/i);
    expect(screen.queryByRole("button", { name: /enable compass/i })).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: /compass/i })).toHaveAccessibleName("Compass: north is up");
  });

  it("once granted, the compass follows the live heading", async () => {
    vi.stubGlobal("DeviceOrientationEvent", Object.assign(class extends Event {}, { requestPermission: async () => "granted" }));
    const { user } = renderMap({ blockId: "C", floor: 0, roomId: null });

    await user.click(screen.getByRole("button", { name: "Enable compass" }));
    act(() => {
      window.dispatchEvent(Object.assign(new Event("deviceorientation"), { webkitCompassHeading: 90 }));
    });

    // C-Block is ~35° from north; facing east (90°) the arrow turns ~55° to the left.
    expect(screen.getByRole("img", { name: /compass/i })).toHaveAccessibleName(
      "Compass: C-Block is north-east of you; turn about 55° to your left",
    );

    act(() => {
      window.dispatchEvent(Object.assign(new Event("deviceorientation"), { webkitCompassHeading: 35 }));
    });
    expect(screen.getByRole("img", { name: /compass/i })).toHaveAccessibleName("Compass: C-Block is north-east of you; straight ahead");

    act(() => {
      window.dispatchEvent(Object.assign(new Event("deviceorientation"), { webkitCompassHeading: 300 }));
    });
    expect(screen.getByRole("img", { name: /compass/i })).toHaveAccessibleName(/turn about 95° to your right$/);
  });

  it("gives up quietly when no compass reading arrives", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.stubGlobal("DeviceOrientationEvent", Object.assign(class extends Event {}, { requestPermission: async () => "granted" }));
    const { user } = renderMap();

    await user.click(screen.getByRole("button", { name: "Enable compass" }));
    act(() => {
      vi.advanceTimersByTime(3500);
    });

    expect(screen.getByRole("note")).toHaveTextContent(/no compass here · north-up/i);
    expect(screen.getByRole("img", { name: /compass/i })).toHaveAccessibleName("Compass: north is up");
  });
});
