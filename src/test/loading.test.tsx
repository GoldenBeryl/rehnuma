import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

const forYou = () => screen.getByRole("region", { name: /for you/i });

describe("first-load skeletons", () => {
  it("For you shows a busy skeleton, then its three answers", async () => {
    renderApp({ latencyMs: 300 });

    expect(forYou()).toHaveAttribute("aria-busy", "true");
    expect(within(forYou()).getByText("Loading questions")).toBeInTheDocument();
    expect(within(forYou()).queryByRole("button", { name: /fork\(\) program/i })).not.toBeInTheDocument();

    expect(await within(forYou()).findByRole("button", { name: /fork\(\) program/i })).toBeInTheDocument();
    expect(forYou()).toHaveAttribute("aria-busy", "false");
    expect(within(forYou()).queryByText("Loading questions")).not.toBeInTheDocument();
  });

  it("Discover's feed loads once per session: a skeleton on the first visit, none on the next", async () => {
    const { user } = renderApp({ latencyMs: 300 });
    await user.click(screen.getByRole("button", { name: "Discover" }));

    const feed = () => screen.getByRole("region", { name: /all questions/i });
    expect(feed()).toHaveAttribute("aria-busy", "true");
    expect(within(feed()).getByText("Loading questions")).toBeInTheDocument();
    expect(await within(feed()).findByRole("list", { name: "Questions" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Home" }));
    await user.click(screen.getByRole("button", { name: "Discover" }));
    expect(feed()).toHaveAttribute("aria-busy", "false");
    expect(within(feed()).getByRole("list", { name: "Questions" })).toBeInTheDocument();
  });
});
