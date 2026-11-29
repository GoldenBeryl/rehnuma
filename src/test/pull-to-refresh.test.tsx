import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen } from "@testing-library/react";
import { renderApp } from "./renderApp";

describe("pull to refresh on Home", () => {
  it("a long pull refreshes and says Home is up to date; a short one springs back", () => {
    vi.useFakeTimers();
    try {
      const { container } = renderApp();
      const main = container.querySelector(".app__main")!;
      const ptr = container.querySelector<HTMLElement>(".ptr")!;

      fireEvent.touchStart(main, { touches: [{ clientY: 100 }] });
      fireEvent.touchMove(main, { touches: [{ clientY: 140 }] });
      expect(ptr).toHaveTextContent("Pull to refresh");
      fireEvent.touchEnd(main);
      expect(ptr).toHaveAttribute("data-phase", "idle");

      fireEvent.touchStart(main, { touches: [{ clientY: 100 }] });
      fireEvent.touchMove(main, { touches: [{ clientY: 300 }] });
      expect(ptr).toHaveTextContent("Let go to refresh");
      fireEvent.touchEnd(main);
      expect(ptr).toHaveTextContent("Refreshing…");

      act(() => vi.advanceTimersByTime(1000));
      expect(screen.getByText("Home is up to date")).toBeInTheDocument();
      act(() => vi.advanceTimersByTime(1100));
      expect(ptr).toHaveAttribute("data-phase", "idle");
    } finally {
      vi.useRealTimers();
    }
  });
});
