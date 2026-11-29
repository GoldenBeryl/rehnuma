import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { ClockProvider } from "../clock/clock";
import { FeedProvider, useFeed } from "../feed/FeedProvider";
import { ANONYMOUS_NAME, filterQuestions } from "../feed/feed";
import { MONDAY_MORNING } from "./renderApp";

const wrapper = ({ children }: { children: ReactNode }) => (
  <ClockProvider clock={() => MONDAY_MORNING}>
    <FeedProvider>{children}</FeedProvider>
  </ClockProvider>
);

describe("feed store", () => {
  it("posting puts the question first in the feed, unanswered, as Abdullah", () => {
    const { result } = renderHook(useFeed, { wrapper });

    let id = "";
    act(() => {
      id = result.current.post({ level: "class", text: "  Is the OS lab on Friday moved to CS-14?  ", anonymous: false }).id;
    });

    const first = result.current.questions[0];
    expect(first.id).toBe(id);
    expect(first).toMatchObject({
      level: "class",
      title: "Is the OS lab on Friday moved to CS-14?",
      author: "Abdullah Khan",
      answer: null,
      askedAt: "2026-03-02T08:00:00",
    });
    expect(result.current.getQuestion(id)).toBe(first);
    expect(filterQuestions(result.current.questions, { level: "class", status: "unanswered" })[0].id).toBe(id);
  });

  it("an anonymous post shows the placeholder name instead of Abdullah", () => {
    const { result } = renderHook(useFeed, { wrapper });

    act(() => {
      result.current.post({ level: "advisory", text: "How do I ask for a deadline extension?", anonymous: true });
    });

    expect(result.current.questions[0].author).toBe(ANONYMOUS_NAME);
    expect(ANONYMOUS_NAME).not.toMatch(/abdullah/i);
  });

  it("a post keeps its optional details and emoji as typed", () => {
    const { result } = renderHook(useFeed, { wrapper });

    act(() => {
      result.current.post({ level: "room", text: "Anyone else lost in week 3? 😅", body: "  Feels like everyone gets it but me 🫠  ", anonymous: false });
    });

    expect(result.current.questions[0]).toMatchObject({ title: "Anyone else lost in week 3? 😅", body: "Feels like everyone gets it but me 🫠" });
  });

  it("removing a posted question takes it out of the feed", () => {
    const { result } = renderHook(useFeed, { wrapper });
    const before = result.current.questions.length;

    let id = "";
    act(() => {
      id = result.current.post({ level: "class", text: "Oops, wrong level", anonymous: false }).id;
    });
    act(() => result.current.remove(id));

    expect(result.current.getQuestion(id)).toBeUndefined();
    expect(result.current.questions).toHaveLength(before);
  });
});
