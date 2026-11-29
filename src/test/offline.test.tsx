import { describe, expect, it } from "vitest";
import { act, screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

const offlineSwitch = () => screen.getByRole("button", { name: /simulate being offline/i });

async function askWhileOffline() {
  const app = renderApp();
  await app.user.click(offlineSwitch());
  await app.user.click(screen.getByRole("button", { name: "Ask" }));
  const sheet = screen.getByRole("dialog", { name: /ask a question/i });
  await app.user.click(within(sheet).getByRole("radio", { name: /room/i }));
  await app.user.type(within(sheet).getByRole("textbox", { name: /your question/i }), "Is the E-Block lift working today?");
  await app.user.click(within(sheet).getByRole("button", { name: "Post" }));
  await screen.findByText("Saved on your phone");
  return app;
}

describe("offline", () => {
  it("says so plainly, and what still works", async () => {
    const { user } = renderApp();
    expect(screen.queryByText(/you're offline/i)).not.toBeInTheDocument();
    await user.click(offlineSwitch());
    expect(offlineSwitch()).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(/you can still read/i).closest('[role="status"]')).toHaveTextContent(/you're offline\. you can still read/i);
  });

  it("a question asked offline waits, marked Not sent yet", async () => {
    const { user } = await askWhileOffline();
    await user.click(screen.getByRole("button", { name: "Discover" }));
    const card = screen.getByRole("button", { name: /e-block lift/i });
    expect(card).toHaveAccessibleDescription(/not sent yet/i);

    await user.click(card);
    const answer = screen.getByRole("region", { name: "Answer" });
    await user.click(within(answer).getByRole("button", { name: "Retry now" }));
    expect(screen.getByText("Still offline")).toBeInTheDocument();
    expect(within(answer).getByText(/saved on your phone/i)).toBeInTheDocument();
  });

  it("coming back online sends it and says so", async () => {
    const { user } = await askWhileOffline();
    await user.click(offlineSwitch());

    expect(await screen.findByText("You're back online")).toBeInTheDocument();
    expect(screen.getByText("Your question is posted.")).toBeInTheDocument();
    expect(screen.queryByText(/you're offline/i)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Discover" }));
    expect(screen.getByRole("button", { name: /e-block lift/i })).toHaveAccessibleDescription(/waiting for an answer/i);
  });

  it("follows the device's own connection too", () => {
    renderApp();
    act(() => {
      window.dispatchEvent(new Event("offline"));
    });
    expect(screen.getByText(/you're offline/i)).toBeInTheDocument();
    act(() => {
      window.dispatchEvent(new Event("online"));
    });
    expect(screen.queryByText(/you're offline\./i)).not.toBeInTheDocument();
  });
});
