import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "../App";
import { initialNavState, type NavState } from "../nav/navigation";

export interface RenderAppOptions {
  /** The fixed "now" the whole app sees. Defaults to a Monday morning in term. */
  now?: Date;
  /** Start with some navigation state already set, e.g. an overlay open. */
  nav?: Partial<NavState>;
  /** Simulated first-load latency for lists (For you, Discover feed). Defaults to 0 so lists render at once. */
  latencyMs?: number;
  /** Start with the first-run intro open. Defaults to closed so tests start on Home. */
  intro?: boolean;
}

/** Monday 2 March 2026, 08:00 local time. */
export const MONDAY_MORNING = new Date(2026, 2, 2, 8, 0);

/**
 * Render the whole Rehnuma app with a fixed clock, as a user would see it.
 * Every app-level test goes through here.
 */
export function renderApp({ now = MONDAY_MORNING, nav, latencyMs = 0, intro = false }: RenderAppOptions = {}) {
  const user = userEvent.setup();
  const result = render(<App now={() => now} nav={{ ...initialNavState, ...nav }} latencyMs={latencyMs} intro={intro} />);
  return { user, ...result };
}

/** Open Discover and press "Show more" until the whole feed is on screen. */
export async function openWholeFeed(user: { click(el: Element): Promise<void> }) {
  const { screen } = await import("@testing-library/react");
  await user.click(screen.getByRole("button", { name: "Discover" }));
  for (let more = screen.queryByRole("button", { name: /^show \d+ more/i }); more; more = screen.queryByRole("button", { name: /^show \d+ more/i })) {
    await user.click(more);
  }
}
