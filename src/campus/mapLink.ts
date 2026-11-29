import type { MapSelection } from "../nav/navigation";
import { defaultFloor, findRoomById, type CampusMatch } from "./geometry";

/** The map selection that shows a search match: a room's block and floor with the room marked, or a block on its default floor. */
export function selectionForMatch(match: CampusMatch): MapSelection {
  return match.kind === "room"
    ? { blockId: match.block.id, floor: match.floor.level, roomId: match.room.id }
    : { blockId: match.block.id, floor: defaultFloor(match.block), roomId: null };
}

/** The map selection for a room id (e.g. a timetable room). Unknown ids still open the map, just with nothing selected. */
export function selectionForRoom(roomId: string): Partial<MapSelection> {
  const match = findRoomById(roomId);
  return match ? selectionForMatch(match) : {};
}
