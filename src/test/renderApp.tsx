import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "../App";
import { initialNavState, type NavState } from "../nav/navigation";
import type { Look } from "../look/look";

export interface RenderAppOptions {
  /** The fixed "now" the whole app sees. Defaults to a Monday morning in term. */
  now?: Date;
  /** Start with some navigation state already set, e.g. an overlay open. */
  nav?: Partial<NavState>;
  /** Simulated first-load latency for lists (For you, Discover feed). Defaults to 0 so lists render at once. */
  latencyMs?: number;
  /** Layout direction. Defaults to the app's default, "sheet". */
  look?: Look;
}

/** Monday 2 March 2026, 08:00 local time. */
export const MONDAY_MORNING = new Date(2026, 2, 2, 8, 0);

/**
 * Render the whole Rehnuma app with a fixed clock, as a user would see it.
 * Every app-level test goes through here.
 */
export function renderApp({ now = MONDAY_MORNING, nav, latencyMs = 0, look = "sheet" }: RenderAppOptions = {}) {
  const user = userEvent.setup();
  const result = render(<App now={() => now} nav={{ ...initialNavState, ...nav }} latencyMs={latencyMs} look={look} />);
  return { user, ...result };
}
