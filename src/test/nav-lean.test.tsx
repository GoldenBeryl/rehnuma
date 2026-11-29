import { describe, expect, it, vi } from "vitest";
import { act, screen } from "@testing-library/react";
import { renderApp } from "./renderApp";
import { LEAN_MS, pickMascot } from "../shell/NavLean";

describe("a mascot leans on the nav bar", () => {
  it("never picks the same mascot twice in a row", () => {
    for (const r of [0, 0.3, 0.6, 0.99]) expect(pickMascot("spark", () => r)).not.toBe("spark");
  });

  it("tapping a tab sends one up for a moment; it's decorative and leaves on its own", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const { user, container } = renderApp();
      await user.click(screen.getByRole("button", { name: "Discover" }));
      const lean = container.querySelector(".nav-lean");
      expect(lean).toHaveAttribute("aria-hidden", "true");

      act(() => vi.advanceTimersByTime(LEAN_MS + 50));
      expect(container.querySelector(".nav-lean")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("not for Ask, whose sheet covers the bar", async () => {
    const { user, container } = renderApp();
    await user.click(screen.getByRole("button", { name: "Ask" }));
    expect(container.querySelector(".nav-lean")).toBeNull();
  });
});
