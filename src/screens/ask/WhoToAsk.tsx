import { useState } from "react";
import { Mascot } from "../../components/Mascot";
import type { LevelId } from "../../data";

type Step = "course" | "section" | "place";

const STEPS: Record<Step, { question: string; answers: { label: string; next: Step | LevelId }[] }> = {
  course: {
    question: "Is it about a course, like a lab, quiz or lecture?",
    answers: [
      { label: "Yes, a course", next: "section" },
      { label: "No", next: "place" },
    ],
  },
  section: {
    question: "Just your section, or everyone taking that course?",
    answers: [
      { label: "My section", next: "class" },
      { label: "Everyone in the course", next: "panel" },
    ],
  },
  place: {
    question: "Is it about a place on campus, like a room, lab or machine?",
    answers: [
      { label: "Yes, a place", next: "room" },
      { label: "No, something bigger", next: "advisory" },
    ],
  },
};

const isLevel = (v: string): v is LevelId => ["advisory", "panel", "class", "room"].includes(v);

/**
 * "Not sure who to ask?": Sage asks two quick questions and picks the level.
 * Help where it's needed, inside the Ask sheet, rather than in a manual.
 */
export function WhoToAsk({ onPick, onCancel }: { onPick: (level: LevelId) => void; onCancel: () => void }) {
  const [step, setStep] = useState<Step>("course");
  const { question, answers } = STEPS[step];
  return (
    <div className="who-to-ask" role="group" aria-label="Help me choose who should answer">
      <span className="who-to-ask__mascot" aria-hidden="true">
        <Mascot name="sage" size={40} label="" bob={false} squashOnTap={false} />
      </span>
      <div className="who-to-ask__body">
        <p className="who-to-ask__q" aria-live="polite">
          {question}
        </p>
        <div className="who-to-ask__answers">
          {answers.map((a) => (
            <button
              key={a.label}
              type="button"
              className="pill-button"
              onClick={() => (isLevel(a.next) ? onPick(a.next) : setStep(a.next))}
            >
              {a.label}
            </button>
          ))}
          <button type="button" className="who-to-ask__cancel" onClick={onCancel}>
            Never mind
          </button>
        </div>
      </div>
    </div>
  );
}

