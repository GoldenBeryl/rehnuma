import { createContext, useContext, useReducer, type Dispatch, type ReactNode } from "react";
import { initialNavState, navReducer, type NavAction, type NavState } from "./navigation";

const NavContext = createContext<{ state: NavState; dispatch: Dispatch<NavAction> } | null>(null);

export function NavProvider({ children, initial = initialNavState }: { children: ReactNode; initial?: NavState }) {
  const [state, dispatch] = useReducer(navReducer, initial);
  return <NavContext.Provider value={{ state, dispatch }}>{children}</NavContext.Provider>;
}

/** Read navigation state and dispatch typed navigation actions (e.g. `{ type: "openMap", select: { roomId } }`). */
export function useNav() {
  const ctx = useContext(NavContext);
  if (!ctx) throw new Error("useNav must be used inside <NavProvider>");
  return ctx;
}
