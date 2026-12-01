import { afterEach, describe, expect, it } from "vitest";
import { act, screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

afterEach(() => {
  for (const k of ["text", "motion", "focus", "reading"]) delete document.documentElement.dataset[k];
  localStorage.clear();
});

async function openProfile() {
  const app = renderApp();
  await app.user.click(screen.getByRole("button", { name: "Profile" }));
  return app;
}

describe("Reading and motion modes", () => {
  it("Focus mode calms the app and also holds motion still", async () => {
    const { user } = await openProfile();
    await user.click(screen.getByRole("switch", { name: "Focus mode" }));
    expect(document.documentElement).toHaveAttribute("data-focus", "on");
    expect(document.documentElement).toHaveAttribute("data-motion", "reduce");
  });

  it("Easier reading switches the typeface and spacing", async () => {
    const { user } = await openProfile();
    await user.click(screen.getByRole("switch", { name: "Easier reading" }));
    expect(document.documentElement).toHaveAttribute("data-reading", "easy");
  });
});

describe("Undo toasts give people time", () => {
  it("a toast with an action can be closed, and stays up with Give me more time", async () => {
    const { user } = await openProfile();
    await user.click(screen.getByRole("switch", { name: "Give me more time" }));
    await user.click(screen.getByRole("button", { name: "Discover" }));
    await user.click(screen.getAllByRole("button", { name: /report a problem in c-block/i })[0]);
    await user.click(screen.getByRole("button", { name: "Send report" }));
    expect(screen.getByText("Reported to Facilities")).toBeInTheDocument();
    await act(() => new Promise((r) => setTimeout(r, 50)));
    await user.click(screen.getByRole("button", { name: "Close message" }));
    expect(screen.queryByText("Reported to Facilities")).not.toBeInTheDocument();
  });
});

describe("Getting around campus", () => {
  it("lists each block's access as text, says when it was checked, and flags a broken lift in words", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Discover" }));
    const section = screen.getByRole("region", { name: "Getting around campus" });
    expect(within(section).getByText(/c-block lift out of order/i)).toBeInTheDocument();
    expect(within(section).getByText(/out of order · ground to 3rd/i)).toBeInTheDocument();
    expect(within(section).getAllByText(/last checked/i).length).toBe(6);
    expect(within(section).getByText(/may be out of date/i)).toBeInTheDocument();
  });

  it("filters to quiet rooms", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Discover" }));
    const section = screen.getByRole("region", { name: "Getting around campus" });
    await user.click(within(section).getByRole("radio", { name: "Quiet rooms" }));
    expect(within(section).getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["B-Block", "F-Block"]);
  });

  it("a report starts with the block already filled in", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Discover" }));
    await user.click(screen.getByRole("button", { name: /report a problem in f-block/i }));
    const dialog = screen.getByRole("dialog", { name: "Report a problem" });
    expect(within(dialog).getByRole("combobox", { name: "Where" })).toHaveValue("F");
  });
});

describe("Teacher voice notes", () => {
  it("a voice-note answer always shows its transcript under the player", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Discover" }));
    await user.click(screen.getAllByRole("button", { name: /four assignments due in one week/i })[0]);
    const player = screen.getByRole("group", { name: /voice note from/i });
    expect(within(player).getByRole("button", { name: "Play voice note" })).toBeInTheDocument();
    expect(within(player).getByRole("radio", { name: "1×" })).toBeChecked();
    expect(screen.getByText("Transcript")).toBeInTheDocument();
    expect(screen.getAllByText(/give it a 50-minute block/).length).toBeGreaterThan(0);
  });
});
