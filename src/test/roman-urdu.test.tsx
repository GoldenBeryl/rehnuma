import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { renderApp } from "./renderApp";
import { understandQuery } from "../search/romanUrdu";
import { searchCampus } from "../campus/geometry";
import { greeting } from "../screens/home/mood/MoodCard";

describe("understanding Roman Urdu", () => {
  it("drops filler words and maps everyday words to campus names", () => {
    expect(understandQuery("lab kahan hai")).toBe("lab");
    expect(understandQuery("CS-12 kidhar hai?")).toBe("cs-12");
    expect(understandQuery("canteen kahan")).toBe("cafe");
    expect(understandQuery("kutub khana kidhar hai")).toBe("library");
    expect(understandQuery("Is the projector in CS-12 fixed")).toBe("is the projector in cs-12 fixed");
  });

  it("keeps what was typed when it's all filler", () => {
    expect(understandQuery("kahan hai")).toBe("kahan hai");
  });

  it("room search understands it", () => {
    expect(searchCampus("cs 12 kahan hai")).toMatchObject({ kind: "room", room: { id: "CS-12" } });
    expect(searchCampus("library kidhar hai")).toMatchObject({ kind: "block" });
  });

  it("Discover search finds labs and the cafe from Roman Urdu", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Discover" }));
    const box = screen.getByRole("searchbox");

    await user.type(box, "canteen kahan hai");
    expect(screen.getByRole("button", { name: /^cafe, .*show on map$/i })).toBeInTheDocument();

    await user.clear(box);
    await user.type(box, "lab kahan hai");
    expect(screen.getAllByRole("button", { name: /lab.*show on map$/i }).length).toBeGreaterThan(0);
  });

  it("the greeting follows the time of day", () => {
    expect(greeting(new Date(2026, 2, 2, 8, 0))).toBe("Subah bakhair");
    expect(greeting(new Date(2026, 2, 2, 14, 0))).toBe("Salam");
    expect(greeting(new Date(2026, 2, 2, 19, 0))).toBe("Shaam bakhair");
    expect(greeting(new Date(2026, 2, 2, 23, 0))).toBe("Shab bakhair");
  });
});
