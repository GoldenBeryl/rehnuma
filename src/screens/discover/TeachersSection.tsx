import { useState } from "react";
import { teachers, type Teacher } from "../../data";
import { Sheet } from "../../components/Sheet";
import { OfficeHours, TeacherAvatar } from "../question/TeacherBits";
import { VerifiedBadge } from "../question/VerifiedBadge";
import { TeacherCard } from "./TeacherCard";
import "../question/question.css";
import "../question/teacher-bits.css";
import "./discover.css";

/** A swipeable row of the verified teachers who answer in Rehnuma. Tapping one opens a small sheet about them. */
export function TeachersSection() {
  const [open, setOpen] = useState<Teacher | null>(null);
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
            <button type="button" className="teacher-row__button" aria-label={`${t.name}, ${t.role}`} onClick={() => setOpen(t)}>
              <TeacherCard teacher={t} />
            </button>
          </li>
        ))}
      </ul>
      {open && <TeacherSheet teacher={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function TeacherSheet({ teacher, onClose }: { teacher: Teacher; onClose: () => void }) {
  return (
    <Sheet title={teacher.name} onClose={onClose}>
      <div className="teacher-sheet">
        <div className="teacher-sheet__who">
          <TeacherAvatar teacher={teacher} size={56} />
          <div>
            <p className="teacher-sheet__role">{teacher.role}</p>
            <p className="teacher-sheet__dept">{teacher.department}</p>
          </div>
        </div>
        <VerifiedBadge />
        <p className="teacher-sheet__note">“{teacher.note}”</p>
        <OfficeHours teacher={teacher} onOpenMap={onClose} />
        <p className="teacher-sheet__reply">{teacher.replyTime}</p>
      </div>
    </Sheet>
  );
}
