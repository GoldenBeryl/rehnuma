import type { MascotName } from "../data";
import { Mascot, type MascotExpression } from "./Mascot";
import { SpeechBubble } from "./SpeechBubble";

/**
 * A mascot with a short line in a speech bubble beside it, for empty and
 * not-found states. The mascot is decorative; the line is real text.
 */
export function MascotSays({
  name,
  line,
  expression = "sad",
  size = 64,
  layout = "stack",
}: {
  name: MascotName;
  line: string;
  expression?: MascotExpression;
  size?: number;
  /** "stack": bubble above the mascot (centred states); "row": bubble to its right (inline notes). */
  layout?: "stack" | "row";
}) {
  return (
    <span className="mascot-says" data-layout={layout}>
      <SpeechBubble tail={layout === "row" ? "left" : "bottom"}>{line}</SpeechBubble>
      <span className="mascot-says__mascot" aria-hidden="true">
        <Mascot name={name} size={size} label="" squashOnTap={false} expression={expression} />
      </span>
    </span>
  );
}
