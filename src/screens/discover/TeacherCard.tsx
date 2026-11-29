import type { Teacher } from "../../data";
import { VerifiedBadge } from "../question/VerifiedBadge";
import { TeacherAvatar } from "../question/TeacherBits";
import "./discover.css";

/** A verified teacher: initials avatar in their tint, name, role or department, and the verified badge. */
export function TeacherCard({ teacher, layout = "tile" }: { teacher: Teacher; layout?: "tile" | "row" }) {
  return (
    <div className={`teacher-card teacher-card--${layout}`}>
      <TeacherAvatar teacher={teacher} />
      <span className="teacher-card__text">
        <span className="teacher-card__name">{teacher.name}</span>
        <span className="teacher-card__dept">{teacher.department}</span>
        {layout === "row" && <span className="teacher-card__role">{teacher.role}</span>}
      </span>
      <VerifiedBadge compact={layout === "row"} />
    </div>
  );
}
