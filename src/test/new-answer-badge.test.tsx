import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

const discoverTab = () => within(screen.getByRole("navigation", { name: /main/i })).getByRole("button", { name: "Discover" });

describe("notification dot on Discover", () => {
  it("stays until everything new is read", async () => {
    const { user } = renderApp();
    expect(discoverTab()).toHaveAccessibleDescription("3 new notifications");
    await user.click(discoverTab());
    await user.click(screen.getByRole("button", { name: /^notifications/i }));
    await user.click(screen.getByRole("button", { name: "Mark all as read" }));
    expect(discoverTab()).not.toHaveAccessibleDescription();
  });
});
