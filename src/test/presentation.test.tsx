import { afterEach, describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Site } from "../site/Site";
import { slides } from "../presentation/slides";

afterEach(() => {
  window.location.hash = "";
  sessionStorage.clear();
});

describe("site header", () => {
  it("has App and Presentation; App is the default", () => {
    localStorage.setItem("rehnuma.introSeen", "1");
    render(<Site />);
    const nav = screen.getByRole("navigation", { name: "Site" });
    expect(within(nav).getByRole("link", { name: "App" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "Presentation" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("navigation", { name: /main/i })).toBeInTheDocument();
  });
});

describe("presentation", () => {
  it("walks through the slides beside the live app, which follows each slide's scene", async () => {
    window.location.hash = "#presentation";
    const user = userEvent.setup();
    render(<Site />);

    expect(screen.getByRole("heading", { level: 1, name: slides[0].title })).toBeInTheDocument();
    expect(screen.getByText(`1 / ${slides.length}`)).toBeInTheDocument();

    const askSlide = slides.findIndex((s) => s.id === "ask");
    await user.click(screen.getByRole("button", { name: `${askSlide + 1}. ${slides[askSlide].title}` }));
    expect(screen.getByRole("heading", { level: 1, name: slides[askSlide].title })).toBeInTheDocument();
    expect(await screen.findByRole("dialog", { name: /ask a question/i })).toBeInTheDocument();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("heading", { level: 1, name: slides[askSlide + 1].title })).toBeInTheDocument();
    expect(await screen.findByRole("region", { name: "Answer" })).toBeInTheDocument();
  });

  it("follows the rubric: design rules and the evaluation are tables, and no speaker script is shown", async () => {
    window.location.hash = "#presentation";
    const user = userEvent.setup();
    render(<Site />);
    expect(screen.queryByRole("button", { name: /script/i })).not.toBeInTheDocument();

    for (const id of ["shneiderman", "norman", "mandel", "nielsen", "evaluation"]) {
      const i = slides.findIndex((s) => s.id === id);
      await user.click(screen.getByRole("button", { name: `${i + 1}. ${slides[i].title}` }));
      const table = screen.getByRole("table");
      expect(within(table).getAllByRole("row")).toHaveLength(slides[i].table!.rows.length + 1);
    }
    expect(screen.getByRole("columnheader", { name: "Severity" })).toBeInTheDocument();
  });

  it("the Notifications slide opens Notifications in the live app", async () => {
    window.location.hash = "#presentation";
    const user = userEvent.setup();
    render(<Site />);
    const i = slides.findIndex((s) => s.id === "notifications");
    await user.click(screen.getByRole("button", { name: `${i + 1}. ${slides[i].title}` }));
    expect(await screen.findByRole("heading", { level: 1, name: "Notifications" })).toBeInTheDocument();
  });
});
