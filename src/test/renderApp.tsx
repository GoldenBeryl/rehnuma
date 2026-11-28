import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "../App";

export interface RenderAppOptions {
  /** The fixed "now" the whole app sees. Defaults to a Monday morning in term. */
  now?: Date;
}

/** Monday 2 March 2026, 08:00 local time. */
export const MONDAY_MORNING = new Date(2026, 2, 2, 8, 0);

/**
 * Render the whole Rehnuma app with a fixed clock, as a user would see it.
 * Every app-level test goes through here.
 */
export function renderApp({ now = MONDAY_MORNING }: RenderAppOptions = {}) {
  const user = userEvent.setup();
  const result = render(<App now={() => now} />);
  return { user, ...result };
}
