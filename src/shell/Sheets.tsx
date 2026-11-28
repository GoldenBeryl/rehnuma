import { useNav } from "../nav/NavProvider";
import { AskSheet } from "../screens/ask/AskSheet";

/** App-wide sheets that sit above every screen. */
export function Sheets() {
  const { state } = useNav();
  return <>{state.askOpen && <AskSheet />}</>;
}
