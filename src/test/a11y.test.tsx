import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import axe from "axe-core";
import { renderApp, openWholeFeed } from "./renderApp";

/**
 * Automated accessibility checks (axe-core) on every screen and the newer
 * overlays. Colour contrast can't be measured in jsdom, so it's checked
 * separately from the design tokens (contrast.test.ts).
 */
async function violations(root: Element = document.body) {
  const result = await axe.run(root, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")})`);
}

describe("accessibility (axe)", () => {
  it.each(["Home", "Discover", "Journey", "Profile"])("%s has no violations", async (tab) => {
    const { user } = renderApp();
    if (tab !== "Home") await user.click(screen.getByRole("button", { name: tab }));
    expect(await violations()).toEqual([]);
  });

  it("Your questions (from Profile) has no violations", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Profile" }));
    await user.click(screen.getByRole("button", { name: "See all your questions" }));
    expect(await violations()).toEqual([]);
  });

  it("a question, the map, and the Ask sheet have no violations", async () => {
    const { user } = renderApp();
    await openWholeFeed(user);
    await user.click(screen.getAllByRole("button", { name: /fork\(\) program print/i })[0]);
    expect(await violations()).toEqual([]);

    await user.click(screen.getByRole("button", { name: "Back" }));
    await user.click(screen.getByRole("button", { name: "Ask" }));
    expect(await violations()).toEqual([]);
  });

  it("notifications, your question's tracker and the teacher answer screen have no violations", async () => {
    const { user } = renderApp();
    await openWholeFeed(user);
    await user.click(screen.getByRole("button", { name: /^notifications/i }));
    expect(await violations()).toEqual([]);

    await user.click(screen.getByRole("button", { name: "Back" }));
    await openWholeFeed(user);
    await user.click(screen.getByRole("button", { name: /swap lab machines/i }));
    expect(await violations()).toEqual([]);

    await user.click(screen.getByRole("button", { name: "Profile" }));
    await user.click(screen.getByRole("button", { name: /answer as mahnoor/i }));
    await user.click(screen.getByRole("button", { name: "Post answer" }));
    expect(await violations()).toEqual([]);
  });

  it("the campus map has no violations", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: /open campus map/i }));
    expect(await violations()).toEqual([]);
  });

  it("the intro, the offline banner and the privacy warning have no violations", async () => {
    const { user } = renderApp({ intro: true });
    expect(await violations()).toEqual([]);
    await user.keyboard("{Escape}");

    await user.click(screen.getByRole("button", { name: /simulate being offline/i }));
    expect(await violations()).toEqual([]);
    await user.click(screen.getByRole("button", { name: /simulate being offline/i }));

    await user.click(screen.getByRole("button", { name: "Ask" }));
    const sheet = screen.getByRole("dialog", { name: /ask a question/i });
    await user.click(within(sheet).getByRole("radio", { name: /room/i }));
    await user.click(within(sheet).getByRole("switch", { name: /ask anonymously/i }));
    await user.type(within(sheet).getByRole("textbox", { name: /your question/i }), "I'm 22L-6123, help");
    await user.click(within(sheet).getByRole("button", { name: "Post" }));
    expect(await violations()).toEqual([]);
  });
});
