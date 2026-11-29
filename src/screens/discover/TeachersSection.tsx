import { teachers } from "../../data";
import { TeacherCard } from "./TeacherCard";
import "../question/question.css";
import "./discover.css";

/** A swipeable row of the verified teachers who answer in Rehnuma. */
export function TeachersSection() {
  return (
    <div className="teachers">
      <div className="section-head">
        <div>
          <h2 className="section-head__title">Verified teachers</h2>
          <p className="section-head__sub">The people who answer in Rehnuma</p>
        </div>
      </div>
      <ul className="teacher-row" aria-label="Verified teachers">
        {teachers.map((t) => (
          <li key={t.id}>
            <TeacherCard teacher={t} />
          </li>
        ))}
      </ul>
    </div>
  );
}
