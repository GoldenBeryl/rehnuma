import { useState } from "react";
import { teacherById } from "../../../data";
import { useClock } from "../../../clock/clock";
import { OfficeHours, TeacherAvatar } from "../../question/TeacherBits";
import { dismissSafetyNet, safetyNetDismissed } from "./moodOfDay";

/** Days in a row of Overwhelmed (today included) before the safety net shows. */
export const SAFETY_NET_DAYS = 3;

/**
 * After several heavy days in a row: one calm, dismissible line pointing to the
 * student advisor's office hours. Offered once a day, never pushed.
 */
export function SafetyNet({ streak }: { streak: number }) {
  const clock = useClock();
  const [dismissed, setDismissed] = useState(() => safetyNetDismissed(clock()));
  if (streak < SAFETY_NET_DAYS || dismissed) return null;

  const advisor = teacherById("sana-iqbal");
  const days = streak === 3 ? "Three" : streak === 4 ? "Four" : `${streak}`;
  return (
    <div className="safety-net" role="note" aria-label="A gentle note">
      <TeacherAvatar teacher={advisor} size={36} />
      <div className="safety-net__text">
        <p className="safety-net__lead">{days} heavy days in a row. You don't have to carry it alone.</p>
        <p className="safety-net__body">
          {advisor.shortName} keeps time for exactly this. No appointment needed, and it stays between you.
        </p>
        <OfficeHours teacher={advisor} />
        <button
          type="button"
          className="safety-net__dismiss"
          onClick={() => {
            dismissSafetyNet(clock());
            setDismissed(true);
          }}
        >
          Not now
        </button>
      </div>
    </div>
  );
}
