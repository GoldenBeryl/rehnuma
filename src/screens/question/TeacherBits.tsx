import { initialsOf, type Teacher } from "../../data";
import { findRoomById } from "../../campus/geometry";
import { selectionForRoom } from "../../campus/mapLink";
import { useNav } from "../../nav/NavProvider";
import "./teacher-bits.css";

/** A soft round initials avatar in the teacher's own tint. Decorative: the name is always shown beside it. */
export function TeacherAvatar({ teacher, size = 44 }: { teacher: Teacher; size?: number }) {
  return (
    <span
      className={`teacher-avatar teacher-avatar--${teacher.tint}`}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      aria-hidden="true"
    >
      {initialsOf(teacher.name)}
    </span>
  );
}

/** "CS-12, C-Block" for a room id, or just the id if the room isn't on the map. */
export const roomLabel = (roomId: string): string => {
  const match = findRoomById(roomId);
  return match ? `${match.room.name}, ${match.block.name}` : roomId;
};

/**
 * Office hours as "Tue 2–4 · [CS-12, C-Block]", where the room is a button
 * that opens the Campus Map with that room marked.
 */
export function OfficeHours({ teacher, onOpenMap }: { teacher: Teacher; onOpenMap?: () => void }) {
  const { dispatch } = useNav();
  const { when, roomId } = teacher.officeHours;
  return (
    <p className="office-hours">
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 4.8V8l2.2 1.4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <span>
        Office hours <strong>{when}</strong>
      </span>
      <span aria-hidden="true">·</span>
      <button
        type="button"
        className="office-hours__room"
        onClick={() => {
          onOpenMap?.();
          dispatch({ type: "openMap", select: selectionForRoom(roomId) });
        }}
      >
        {roomLabel(roomId)}
      </button>
    </p>
  );
}
