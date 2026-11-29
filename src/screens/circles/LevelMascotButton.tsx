import type { Level } from "../../data";
import { mascotDisplayName } from "../../data";
import { Mascot } from "../../components/Mascot";
import { Tilt } from "../../components/Tilt";
import { useNav } from "../../nav/NavProvider";

/** Open Discover's feed filtered to one level (the answered-state filter is cleared so the level shows in full). */
export function useOpenLevel() {
  const { dispatch } = useNav();
  return (level: Level) => {
    dispatch({ type: "setDiscoverStatus", status: null });
    dispatch({ type: "openDiscover", level: level.id, anchor: "feed" });
  };
}

/** The accessible name of a level's mascot button, e.g. "Sage, Advisory circle". */
export const levelMascotLabel = (level: Level) => `${mascotDisplayName[level.mascot]}, ${level.name} circle`;

/** A tilting, bobbing mascot for a level. Decorative: the surrounding button carries the name. */
export function LevelMascot({ level, size }: { level: Level; size: number }) {
  return (
    <Tilt>
      <Mascot name={level.mascot} size={size} label="" />
    </Tilt>
  );
}
