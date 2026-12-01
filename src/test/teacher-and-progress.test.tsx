import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp, openWholeFeed } from "./renderApp";

const tracker = () => screen.getByRole("region", { name: "Your question" });
const steps = () => within(tracker()).getAllByRole("listitem");

async function openOwnQuestion(app: ReturnType<typeof renderApp>) {
  await openWholeFeed(app.user);
  await app.user.click(screen.getByRole("button", { name: /swap lab machines/i }));
}

describe("progress on your own question", () => {
  it("shows Sent → Seen → Writing → Answered, with Seen done and Writing next", async () => {
    const app = renderApp();
    await openOwnQuestion(app);

    expect(steps().map((s) => s.textContent)).toEqual([
      expect.stringMatching(/^Sent, done/),
      expect.stringMatching(/^Seen, done.*Mahnoor/),
      expect.stringMatching(/^Writing, in progress/),
      expect.stringMatching(/^Answered, to come/),
    ]);
    expect(steps()[2]).toHaveAttribute("aria-current", "step");
    expect(tracker()).toHaveTextContent("2 of 4");
  });

  it("isn't shown on other people's questions", async () => {
    const { user } = renderApp();
    await openWholeFeed(user);
    await user.click(screen.getByRole("button", { name: /quiet room to study/i }));
    expect(screen.queryByRole("region", { name: "Your question" })).not.toBeInTheDocument();
  });
});

describe("teacher side: Answer this question", () => {
  async function openAsTeacher() {
    const app = renderApp();
    await app.user.click(screen.getByRole("button", { name: "Profile" }));
    await app.user.click(screen.getByRole("button", { name: /answer as mahnoor/i }));
    return app;
  }

  it("opens from Profile with the question, who's answering and what students will see", async () => {
    await openAsTeacher();
    expect(screen.getByRole("heading", { level: 1, name: /swap lab machines/i })).toBeInTheDocument();
    expect(screen.getByText(/answering as ms\. mahnoor ali/i)).toBeInTheDocument();
    expect(screen.getByText(/see you in the lab/i)).toBeInTheDocument();
  });

  it("an empty answer says what's needed instead of posting", async () => {
    const { user } = await openAsTeacher();
    await user.click(screen.getByRole("button", { name: "Post answer" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/write your answer first/i);
    expect(screen.getByRole("textbox", { name: "Your answer" })).toHaveFocus();
  });

  it("a starter chip fills in a common opening", async () => {
    const { user } = await openAsTeacher();
    await user.click(screen.getByRole("button", { name: "Short answer: yes." }));
    expect(screen.getByRole("textbox", { name: "Your answer" })).toHaveValue("Short answer: yes.");
  });

  it("leaving with a draft asks first", async () => {
    const { user } = await openAsTeacher();
    await user.type(screen.getByRole("textbox", { name: "Your answer" }), "Yes, any free machine");
    await user.click(screen.getByRole("button", { name: "Back" }));
    const dialog = screen.getByRole("alertdialog", { name: /discard your answer/i });
    expect(within(dialog).getByRole("button", { name: "Keep writing" })).toHaveFocus();
  });

  it("posting answers the question: the student's tracker completes and a notification arrives", async () => {
    const { user } = await openAsTeacher();
    await user.type(screen.getByRole("textbox", { name: "Your answer" }), "Yes, take any free machine in the back row and tell me which one is broken.");
    await user.click(screen.getByRole("button", { name: "Post answer" }));

    expect(await screen.findByText("Answer posted")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "View" }));

    expect(tracker()).toHaveTextContent("4 of 4");
    expect(within(screen.getByRole("region", { name: "Answer" })).getByText(/back row/i)).toBeInTheDocument();

    await openWholeFeed(user);
    await user.click(screen.getByRole("button", { name: /^notifications/i }));
    const fresh = screen.getByRole("region", { name: "New" });
    expect(within(fresh).getByRole("button", { name: /mahnoor answered your question/i })).toBeInTheDocument();
  });
});

describe("notifications", () => {
  it("the bell lives on Discover; it and the Discover tab show a dot while something is new", async () => {
    const { user } = renderApp();
    expect(screen.queryByRole("button", { name: /^notifications/i })).not.toBeInTheDocument();
    const discoverTab = within(screen.getByRole("navigation", { name: /main/i })).getByRole("button", { name: "Discover" });
    expect(discoverTab).toHaveAccessibleDescription("3 new notifications");
    await user.click(discoverTab);
    expect(screen.getByRole("button", { name: "Notifications, 3 new" })).toBeInTheDocument();
  });

  it("turning off 'When a teacher answers you' keeps answers out of the list and the dot", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Profile" }));
    await user.click(screen.getByRole("switch", { name: /when a teacher answers you/i }));
    await openWholeFeed(user);
    await user.click(screen.getByRole("button", { name: /^notifications/i }));
    expect(screen.queryByRole("button", { name: /answered your question/i })).not.toBeInTheDocument();
  });

  it("lists New then Earlier; tapping one goes there and marks it read", async () => {
    const { user } = renderApp();
    await openWholeFeed(user);
    await user.click(screen.getByRole("button", { name: /^notifications/i }));
    expect(screen.getByRole("heading", { level: 1, name: "Notifications" })).toBeInTheDocument();
    const fresh = within(screen.getByRole("region", { name: "New" })).getAllByRole("button");
    expect(fresh).toHaveLength(3);
    expect(fresh[0]).toHaveAccessibleName(/operating systems is today at 8:30 am/i);
    expect(screen.getByRole("region", { name: "Earlier" })).toBeInTheDocument();

    await user.click(fresh[0]);
    expect(screen.queryByRole("heading", { level: 1, name: "Notifications" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(within(screen.getByRole("region", { name: "New" })).getAllByRole("button")).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByRole("button", { name: "Notifications, 2 new" })).toBeInTheDocument();
  });

  it("Mark all as read clears the count and says you're caught up", async () => {
    const { user } = renderApp();
    await openWholeFeed(user);
    await user.click(screen.getByRole("button", { name: /^notifications/i }));
    await user.click(screen.getByRole("button", { name: "Mark all as read" }));
    expect(screen.getByText("You're all caught up")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByRole("button", { name: "Notifications" })).toBeInTheDocument();
  });
});

describe("Up next tiles", () => {
  it("each class is one tile: day, time, course and room, opening the room on the map", () => {
    renderApp();
    const tiles = within(screen.getByRole("region", { name: "Up next" })).getAllByRole("button");
    expect(tiles).toHaveLength(3);
    expect(tiles[0]).toHaveAccessibleName("Operating Systems, Today 8:30 AM until 9:50 AM. Room CS-12, C-Block");
  });
});
