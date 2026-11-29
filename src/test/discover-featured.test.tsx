import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

async function openDiscover() {
  const app = renderApp();
  await app.user.click(screen.getByRole("button", { name: "Discover" }));
  return app;
}

const carousel = () => screen.getByRole("region", { name: /featured questions/i });
const currentSlide = () => within(carousel()).getByRole("group", { name: /of 3/i });

describe("Discover featured carousel", () => {
  it("shows one featured question at a time with position dots", async () => {
    await openDiscover();

    expect(currentSlide()).toHaveAccessibleName(/1 of 3/i);
    expect(within(currentSlide()).getByRole("button", { name: /four assignments due in one week/i })).toBeInTheDocument();
    const dots = within(carousel()).getByRole("group", { name: /choose a featured question/i });
    expect(within(dots).getAllByRole("button")).toHaveLength(3);
    expect(within(dots).getByRole("button", { name: /1/ })).toHaveAttribute("aria-current", "true");
  });

  it("Next, Previous and the dots move between slides", async () => {
    const { user } = await openDiscover();

    await user.click(within(carousel()).getByRole("button", { name: /next/i }));
    expect(currentSlide()).toHaveAccessibleName(/2 of 3/i);
    expect(within(currentSlide()).getByRole("button", { name: /medical leave/i })).toBeInTheDocument();

    await user.click(within(carousel()).getByRole("button", { name: /previous/i }));
    expect(currentSlide()).toHaveAccessibleName(/1 of 3/i);

    await user.click(within(carousel()).getByRole("button", { name: /show featured question 3/i }));
    expect(currentSlide()).toHaveAccessibleName(/3 of 3/i);
    expect(within(carousel()).getByRole("button", { name: /next/i })).toBeDisabled();
  });

  it("arrow keys move between slides", async () => {
    const { user } = await openDiscover();

    within(carousel()).getByRole("button", { name: /next/i }).focus();
    await user.keyboard("{ArrowRight}");
    expect(currentSlide()).toHaveAccessibleName(/2 of 3/i);
    await user.keyboard("{ArrowLeft}");
    expect(currentSlide()).toHaveAccessibleName(/1 of 3/i);
  });

  it("tapping the featured question opens its detail", async () => {
    const { user } = await openDiscover();

    await user.click(within(currentSlide()).getByRole("button", { name: /four assignments/i }));

    expect(screen.getByRole("heading", { level: 1, name: /four assignments due in one week/i })).toBeInTheDocument();
  });
});

describe("Discover verified teachers", () => {
  it("shows a row of verified teachers with name, department and badge", async () => {
    await openDiscover();

    const row = screen.getByRole("list", { name: /verified teachers/i });
    const items = within(row).getAllByRole("listitem");
    expect(items.length).toBe(7);
    const hira = items.find((li) => within(li).queryByText("Ms. Hira Tariq"))!;
    expect(within(hira).getByText("Computer Science")).toBeInTheDocument();
    expect(within(hira).getByText(/verified teacher/i)).toBeInTheDocument();
  });
});
