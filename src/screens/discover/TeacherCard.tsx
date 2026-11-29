import type { Teacher } from "../../data";
import { VerifiedBadge } from "../question/VerifiedBadge";
import "./discover.css";

/** Initials for the avatar, skipping titles: "Dr. Sana Iqbal" → "SI". */
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => !/^(dr|mr|ms|mrs|prof)\.?$/i.test(w))
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

/** A verified teacher: initials, name, role or department, and the verified badge. */
export function TeacherCard({ teacher, layout = "tile" }: { teacher: Teacher; layout?: "tile" | "row" }) {
  return (
    <div className={`teacher-card teacher-card--${layout}`}>
      <span className="teacher-card__avatar" aria-hidden="true">
        {initials(teacher.name)}
      </span>
      <span className="teacher-card__text">
        <span className="teacher-card__name">{teacher.name}</span>
        <span className="teacher-card__dept">{teacher.department}</span>
        {layout === "row" && <span className="teacher-card__role">{teacher.role}</span>}
      </span>
      <VerifiedBadge compact={layout === "row"} />
    </div>
  );
}
