import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

async function openAsk() {
  const app = renderApp();
  await app.user.click(screen.getByRole("button", { name: "Ask" }));
  return { ...app, sheet: screen.getByRole("dialog", { name: /ask a question/i }) };
}

const questionBox = (sheet: HTMLElement) => within(sheet).getByRole("textbox", { name: /your question/i }) as HTMLTextAreaElement;

describe("Ask sheet: details and emoji", () => {
  it("details are optional and tucked behind a link; posted details show on the question", async () => {
    const { user, sheet } = await openAsk();
    expect(within(sheet).queryByRole("textbox", { name: /details/i })).not.toBeInTheDocument();

    const addDetails = within(sheet).getByRole("button", { name: /add details/i });
    expect(addDetails).toHaveAttribute("aria-expanded", "false");
    await user.click(addDetails);
    const details = within(sheet).getByRole("textbox", { name: /details/i });
    expect(details).toHaveFocus();

    await user.click(within(sheet).getByRole("radio", { name: /room/i }));
    await user.type(questionBox(sheet), "Anyone else lost in week 3?");
    await user.type(details, "Feels like everyone gets it but me.");
    await user.click(within(sheet).getByRole("button", { name: "Post" }));
    await screen.findByText(/posted to room/i);

    await user.click(screen.getByRole("button", { name: "Discover" }));
    await user.click(screen.getByRole("button", { name: /anyone else lost in week 3/i }));
    expect(screen.getByText("Feels like everyone gets it but me.")).toBeInTheDocument();
  });

  it("the emoji button opens a small picker with tabs, and a pick goes in at the cursor", async () => {
    const { user, sheet } = await openAsk();
    const box = questionBox(sheet);
    await user.type(box, "Is it  ok?");
    box.setSelectionRange(6, 6);

    const emojiButton = within(sheet).getByRole("button", { name: /add emoji to your question/i });
    expect(emojiButton).toHaveAttribute("aria-expanded", "false");
    await user.click(emojiButton);
    const picker = screen.getByRole("dialog", { name: /emoji/i });
    const tabs = within(picker).getAllByRole("tab").map((t) => t.textContent);
    expect(tabs).toEqual(["Feelings", "Study", "Campus", "Celebrate"]);
    expect(within(picker).getByRole("tab", { name: "Feelings" })).toHaveAttribute("aria-selected", "true");

    await user.click(within(picker).getByRole("button", { name: "Sweat smile" }));

    expect(box.value).toBe("Is it 😅 ok?");
    expect(screen.queryByRole("dialog", { name: /emoji/i })).not.toBeInTheDocument();
    expect(box).toHaveFocus();
  });

  it("other tabs hold study, campus and celebration emoji; Escape closes only the picker", async () => {
    const { user, sheet } = await openAsk();
    await user.click(within(sheet).getByRole("button", { name: /add emoji to your question/i }));
    const picker = screen.getByRole("dialog", { name: /emoji/i });

    await user.click(within(picker).getByRole("tab", { name: "Study" }));
    expect(within(picker).getByRole("tabpanel", { name: "Study" })).toBeInTheDocument();
    expect(within(picker).getByRole("button", { name: "Books" })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: /emoji/i })).not.toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: /ask a question/i })).toBeInTheDocument();
    expect(within(sheet).getByRole("button", { name: /add emoji to your question/i })).toHaveFocus();
  });

  it("the details field has its own emoji button", async () => {
    const { user, sheet } = await openAsk();
    await user.click(within(sheet).getByRole("button", { name: /add details/i }));

    await user.click(within(sheet).getByRole("button", { name: /add emoji to your details/i }));
    await user.click(within(screen.getByRole("dialog", { name: /emoji/i })).getByRole("button", { name: "Thinking" }));

    expect(within(sheet).getByRole("textbox", { name: /details/i })).toHaveValue("🤔");
    expect(questionBox(sheet)).toHaveValue("");
  });
});
