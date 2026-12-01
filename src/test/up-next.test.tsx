import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

/** The Up next section on Home and its class rows, as a user sees them. */
function upNext() {
  const region = screen.getByRole("region", { name: "Up next" });
  const rows = within(region).getAllByRole("listitem");
  return { region, rows };
}

describe("Up next on Home", () => {
  it("on a weekday morning shows today's next three classes with time, room and block, labelled Today", () => {
    renderApp({ now: new Date(2026, 2, 2, 8, 0) }); // Monday 08:00

    const { region, rows } = upNext();
    expect(rows).toHaveLength(3);
    for (const row of rows) expect(within(row).getByRole("button")).toHaveAccessibleName(/Today/);
    for (const row of rows) expect(row).not.toHaveTextContent("Today"); // the header says the day once

    expect(rows[0]).toHaveTextContent("Operating Systems");
    expect(rows[0]).toHaveTextContent("8:30 AM");
    expect(within(rows[0]).getByRole("button", { name: /Room CS-12, C-Block$/ })).toBeInTheDocument();
    expect(rows[1]).toHaveTextContent("Database Systems");
    expect(rows[2]).toHaveTextContent("Theory of Automata");
    expect(within(region).queryByText(/done for today/i)).not.toBeInTheDocument();
  });

  it("skips classes that have already finished today", () => {
    renderApp({ now: new Date(2026, 2, 2, 10, 30) }); // Monday, during the second class

    const { rows } = upNext();
    expect(rows[0]).toHaveTextContent("Database Systems");
    expect(rows[0]).toHaveTextContent("Today");
  });

  it("near the end of the day fills the rest of the list from tomorrow", () => {
    renderApp({ now: new Date(2026, 2, 2, 13, 0) }); // Monday, only the last class left

    const { rows } = upNext();
    expect(rows.map((r) => (r.textContent?.includes("Today") ? "Today" : "Tomorrow"))).toEqual([
      "Today",
      "Tomorrow",
      "Tomorrow",
    ]);
    expect(rows[0]).toHaveTextContent("Probability & Statistics");
  });

  it("after the last class says Done for today and shows tomorrow's classes", () => {
    renderApp({ now: new Date(2026, 2, 2, 17, 0) }); // Monday 17:00

    const { region, rows } = upNext();
    expect(within(region).getByText(/done for today/i)).toBeInTheDocument();
    expect(within(region).getByText(/library's open till 9/i)).toBeInTheDocument();
    for (const row of rows) expect(within(row).getByRole("button")).toHaveAccessibleName(/Tomorrow/);
    for (const row of rows) expect(row).not.toHaveTextContent("Tomorrow"); // the header says the day once
    expect(rows[0]).toHaveTextContent("Software Engineering");
  });

  it("on Saturday night rolls forward to Monday's classes, labelled Monday", () => {
    renderApp({ now: new Date(2026, 2, 7, 22, 0) }); // Saturday 22:00

    const { region, rows } = upNext();
    expect(rows).toHaveLength(3);
    for (const row of rows) expect(within(row).getByRole("button")).toHaveAccessibleName(/Monday/);
    for (const row of rows) expect(row).not.toHaveTextContent("Monday"); // the header says the day once
    expect(rows[0]).toHaveTextContent("Operating Systems");
    expect(within(region).queryByText(/done for today/i)).not.toBeInTheDocument();
  });

  it("on Sunday evening labels Monday's classes Tomorrow", () => {
    renderApp({ now: new Date(2026, 2, 8, 19, 0) }); // Sunday 19:00

    const { rows } = upNext();
    for (const row of rows) expect(within(row).getByRole("button")).toHaveAccessibleName(/Tomorrow/);
    for (const row of rows) expect(row).not.toHaveTextContent("Tomorrow"); // the header says the day once
  });

  it("on Friday after classes rolls over the weekend to Monday", () => {
    renderApp({ now: new Date(2026, 2, 6, 18, 0) }); // Friday 18:00

    const { region, rows } = upNext();
    expect(within(region).getByText(/done for today/i)).toBeInTheDocument();
    for (const row of rows) expect(within(row).getByRole("button")).toHaveAccessibleName(/Monday/);
    for (const row of rows) expect(row).not.toHaveTextContent("Monday"); // the header says the day once
  });

  it("Done for today ends warmly: a waving mascot says when it'll see you next", () => {
    const monday = renderApp({ now: new Date(2026, 2, 2, 17, 0) });
    expect(within(upNext().region).getByText("See you tomorrow!")).toBeInTheDocument();
    monday.unmount();

    const friday = renderApp({ now: new Date(2026, 2, 6, 18, 0) });
    expect(within(upNext().region).getByText("See you Monday!")).toBeInTheDocument();
    friday.unmount();

    renderApp({ now: new Date(2026, 2, 2, 22, 0) }); // late: rest comes first
    expect(within(upNext().region).getByText("Sleep well!")).toBeInTheDocument();
  });

  it("on Friday, Jumu'ah slots in after the last class, at the Masjid", () => {
    renderApp({ now: new Date(2026, 2, 6, 9, 0) }); // Friday 09:00

    const { rows } = upNext();
    const names = rows.map((r) => r.textContent);
    const jumuah = names.findIndex((t) => t?.includes("Jumu'ah break"));
    expect(jumuah).toBeGreaterThan(names.findIndex((t) => t?.includes("Software Engineering")));
    expect(rows[jumuah]).toHaveTextContent("1:10 PM");
    expect(rows[jumuah]).toHaveTextContent(/until 2:00 pm · masjid/i);
  });

  it("on Thursday evening, Friday's Jumu'ah is already in the list", () => {
    renderApp({ now: new Date(2026, 2, 5, 18, 0) });
    expect(upNext().rows.some((r) => r.textContent?.includes("Jumu'ah break"))).toBe(true);
  });

  it("there's no Jumu'ah row on other days", () => {
    renderApp();
    expect(upNext().rows.some((r) => r.textContent?.includes("Jumu'ah"))).toBe(false);
  });
});
