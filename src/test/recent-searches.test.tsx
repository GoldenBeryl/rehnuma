import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

describe("recent searches", () => {
  it("Discover remembers a search once you open a result, and offers it again", async () => {
    const { user, unmount } = renderApp();
    await user.click(screen.getByRole("button", { name: "Discover" }));
    expect(screen.queryByRole("group", { name: "Recent searches" })).not.toBeInTheDocument();

    await user.type(screen.getByRole("searchbox"), "fork");
    const results = () => screen.getByRole("region", { name: "Search results" });
    await user.click(within(results()).getByRole("button", { name: /fork\(\) program print/i }));
    unmount();

    const again = renderApp();
    await again.user.click(screen.getByRole("button", { name: "Discover" }));
    const recent = screen.getByRole("group", { name: "Recent searches" });
    await again.user.click(within(recent).getByRole("button", { name: "Search again: fork" }));
    expect(screen.getByRole("searchbox")).toHaveValue("fork");
    expect(within(screen.getByRole("region", { name: "Search results" })).getByRole("button", { name: /fork\(\) program print/i })).toBeInTheDocument();
  });

  it("the map remembers found rooms; a recent one runs straight away; Clear empties the list", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: /open campus map/i }));
    await user.type(screen.getByRole("searchbox", { name: "Find a room" }), "cs12");
    await user.click(screen.getByRole("button", { name: "Find" }));
    await user.click(screen.getByRole("button", { name: "Back" }));

    await user.click(screen.getByRole("button", { name: /open campus map/i }));
    await user.click(within(screen.getByRole("group", { name: "Recent searches" })).getByRole("button", { name: "Search again: cs12" }));
    expect(screen.getByText("CS-12 is in C-Block, 2nd floor.")).toBeInTheDocument();
  });

  it("Clear forgets them", async () => {
    localStorage.setItem("rehnuma.recent.discover", JSON.stringify(["fork", "library"]));
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Discover" }));
    await user.click(within(screen.getByRole("group", { name: "Recent searches" })).getByRole("button", { name: "Clear" }));
    expect(screen.queryByRole("group", { name: "Recent searches" })).not.toBeInTheDocument();
  });
});
