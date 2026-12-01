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

const goTo = async (user: ReturnType<typeof userEvent.setup>, id: string) => {
  const i = slides.findIndex((s) => s.id === id);
  await user.click(screen.getByRole("button", { name: `${i + 1}. ${slides[i].title}` }));
  return slides[i];
};

describe("presentation", () => {
  it("walks through the slides beside the live app, which follows each slide's scene", async () => {
    window.location.hash = "#presentation";
    const user = userEvent.setup();
    render(<Site />);

    expect(screen.getByRole("heading", { level: 1, name: slides[0].title })).toBeInTheDocument();
    expect(screen.getByText(`1 / ${slides.length}`)).toBeInTheDocument();

    const ask = await goTo(user, "ask");
    expect(screen.getByRole("heading", { level: 1, name: ask.title })).toBeInTheDocument();
    expect(await screen.findByRole("dialog", { name: /ask a question/i })).toBeInTheDocument();

    await user.keyboard("{ArrowRight}");
    const next = slides[slides.indexOf(ask) + 1];
    expect(screen.getByRole("heading", { level: 1, name: next.title })).toBeInTheDocument();
  });

  it("every demo slide has buttons that drive the phone", async () => {
    window.location.hash = "#presentation";
    const user = userEvent.setup();
    render(<Site />);
    for (const s of slides.filter((s) => s.part === "demo")) expect(s.actions?.length).toBeGreaterThan(0);

    await goTo(user, "notifications");
    const show = screen.getByRole("group", { name: "Show in the app" });
    await user.click(within(show).getByRole("button", { name: "Open Notifications" }));
    expect(within(show).getByRole("button", { name: "Open Notifications" })).toHaveAttribute("aria-pressed", "true");
    expect(await screen.findByRole("heading", { level: 1, name: "Notifications" })).toBeInTheDocument();
  });

  it("a why slide shows its philosophy, sources and the app's elements, with the phone one tap away", async () => {
    window.location.hash = "#presentation";
    const user = userEvent.setup();
    render(<Site />);
    const slide = await goTo(user, "why-waiting");
    expect(screen.getByText(slide.points![0].term)).toBeInTheDocument();
    expect(screen.getByText(/sources/i)).toBeInTheDocument();
    expect(screen.getByLabelText("Interface elements from the app")).toBeInTheDocument();
    expect(screen.getByText("Question tracker")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Live app" }));
    expect(screen.queryByLabelText("Interface elements from the app")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Live app")).toBeVisible();
  });

  it("design rules and the evaluation are tables", async () => {
    window.location.hash = "#presentation";
    const user = userEvent.setup();
    render(<Site />);
    for (const id of ["shneiderman", "norman", "mandel", "nielsen", "evaluation"]) {
      const s = await goTo(user, id);
      const table = screen.getByRole("table");
      expect(within(table).getAllByRole("row")).toHaveLength(s.table!.rows.length + 1);
    }
    expect(screen.getByRole("columnheader", { name: "Severity" })).toBeInTheDocument();
  });
});
