import { useId, useRef, useState } from "react";
import { Mascot } from "../../components/Mascot";
import { Switch } from "../../components/Switch";
import { Dialog } from "../../components/Dialog";
import { levels, student, teacherById } from "../../data";
import { useFeed } from "../../feed/FeedProvider";
import { useIntro } from "../../intro/IntroProvider";
import { useSettings, type Settings } from "../../settings/SettingsProvider";
import { useToast } from "../../toast/ToastProvider";
import { useNav } from "../../nav/NavProvider";
import { OfficeHours } from "../question/TeacherBits";
import "../question/teacher-bits.css";
import "./profile.css";

/**
 * Profile: who you are, your circles, how the app looks and moves for you,
 * help, and control over your own questions.
 */
export function ProfileScreen() {
  return (
    <div className="screen screen--profile">
      <header className="profile-head">
        <span className="profile-head__avatar" aria-hidden="true">
          AK
        </span>
        <div>
          <h1 className="profile-head__name">{student.fullName}</h1>
          <p className="profile-head__meta">
            {student.programme} · Semester {student.semester} · Section {student.section}
          </p>
          <p className="profile-head__meta">{student.campus}</p>
        </div>
      </header>

      <CirclesGroup />
      <Appearance />
      <Notifications />
      <Help />
      <TeacherSide />
      <YourQuestions />
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  const id = useId();
  return (
    <section className="profile-group" aria-labelledby={id}>
      <h2 id={id} className="profile-group__title">
        {title}
      </h2>
      {children}
    </section>
  );
}

function CirclesGroup() {
  return (
    <Group title="Your circles">
      <ul className="profile-circles">
        {levels.map((l) => (
          <li key={l.id}>
            <Mascot name={l.mascot} size={36} label="" bob={false} squashOnTap={false} />
            <span>
              <strong>{l.name}</strong>
              {l.blurb}
            </span>
          </li>
        ))}
      </ul>
    </Group>
  );
}

const SIZES = ["standard", "large"] as const;

function Appearance() {
  const { settings, update } = useSettings();
  return (
    <Group title="Reading and motion">
      <div className="profile-row">
        <span className="profile-row__label" id="text-size-label">
          Text size
        </span>
        <div className="segmented" role="radiogroup" aria-labelledby="text-size-label">
          {SIZES.map((size, i) => (
            <button
              key={size}
              type="button"
              role="radio"
              aria-checked={settings.textSize === size}
              tabIndex={settings.textSize === size ? 0 : -1}
              className="segmented__option"
              onClick={() => update({ textSize: size })}
              onKeyDown={(e) => {
                // Arrow keys move the choice, as in any radio group.
                const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                if (!step) return;
                e.preventDefault();
                const next = SIZES[(i + step + SIZES.length) % SIZES.length];
                update({ textSize: next });
                (e.currentTarget.parentElement?.children[SIZES.indexOf(next)] as HTMLElement | undefined)?.focus();
              }}
            >
              {size === "standard" ? "Standard" : "Large"}
            </button>
          ))}
        </div>
      </div>
      <SettingSwitch
        name="reduceMotion"
        label="Reduce motion"
        hint="Mascots hold still and screens fade instead of moving. Your device's own setting is always followed too."
      />
      <SettingSwitch
        name="focusMode"
        label="Focus mode"
        hint="A calmer app for busy days: no patterns, mascots or emoji bursts, and nothing moves. Helpful with ADHD, migraines or exam week."
      />
      <SettingSwitch
        name="easyReading"
        label="Easier reading"
        hint="A plainer typeface with more space between letters and lines. Many students with dyslexia find it easier."
      />
      <SettingSwitch
        name="moreTime"
        label="Give me more time"
        hint="Messages with an action, like Undo, stay until you close them."
      />
    </Group>
  );
}

function Notifications() {
  return (
    <Group title="Notifications">
      <SettingSwitch name="notifyAnswers" label="When a teacher answers you" hint="Answers, Seen and Writing show in Notifications and as the dot on Discover." />
      <SettingSwitch name="notifyCheckIns" label="A gentle evening check-in" hint="One message at 8 pm asking how the day went. Never more." />
      <p className="profile-note">This is a prototype, so nothing is actually sent.</p>
    </Group>
  );
}

function SettingSwitch({ name, label, hint }: { name: keyof Pick<Settings, "reduceMotion" | "focusMode" | "easyReading" | "moreTime" | "notifyAnswers" | "notifyCheckIns">; label: string; hint: string }) {
  const { settings, update } = useSettings();
  const labelId = useId();
  const hintId = useId();
  return (
    <div className="profile-row">
      <span className="profile-row__text">
        <span id={labelId} className="profile-row__label">
          {label}
        </span>
        <span id={hintId} className="profile-row__hint">
          {hint}
        </span>
      </span>
      <Switch checked={settings[name]} onChange={(v) => update({ [name]: v })} labelledBy={labelId} describedBy={hintId} />
    </div>
  );
}

function Help() {
  const intro = useIntro();
  const advisor = teacherById("sana-iqbal");
  return (
    <Group title="Help">
      <button type="button" className="profile-link" onClick={intro.show}>
        How Rehnuma works
        <Chevron />
      </button>
      <div className="profile-talk">
        <p className="profile-row__label">Need to talk to someone?</p>
        <p className="profile-row__hint">{advisor.name}, Student Advisor, keeps time for exactly this.</p>
        <OfficeHours teacher={advisor} />
      </div>
      <div className="profile-talk">
        <p className="profile-row__label">Shortcuts</p>
        <ul className="profile-shortcuts">
          <li>Swipe left or right on a screen to move between tabs</li>
          <li>
            On a keyboard: <kbd>N</kbd> asks a question, <kbd>/</kbd> searches Discover
          </li>
        </ul>
      </div>
    </Group>
  );
}

/**
 * Prototype only: step into a teacher's shoes and answer a waiting question.
 * Prefers the student's own question a teacher has already seen, so the demo
 * shows their tracker move from Seen to Writing to Answered.
 */
function TeacherSide() {
  const { questions } = useFeed();
  const { dispatch } = useNav();
  const waiting = questions.filter((q) => !q.answer && !q.pending);
  const pick = waiting.find((q) => q.mine && q.activity) ?? waiting.find((q) => q.activity) ?? waiting[0];
  if (!pick) return null;
  const teacher = teacherById(pick.activity?.seenBy ?? levelTeacher(pick.level));
  return (
    <Group title="Teacher side">
      <p className="profile-row__hint">
        Prototype: see how a verified teacher answers. {pick.mine ? "Your question is" : "A question is"} waiting for {teacher.shortName}.
      </p>
      <button type="button" className="profile-link" onClick={() => dispatch({ type: "openAnswer", questionId: pick.id, teacherId: teacher.id })}>
        Answer as {teacher.shortName} ({teacher.role})
        <Chevron />
      </button>
    </Group>
  );
}

/** Someone who answers at a level, for questions nobody has opened yet. */
const levelTeacher = (level: string): string =>
  ({ advisory: "sana-iqbal", panel: "kamran-saeed", class: "usman-raza", room: "mahnoor-ali" })[level] ?? "sana-iqbal";

function YourQuestions() {
  const { questions, remove } = useFeed();
  const { dispatch } = useNav();
  const toast = useToast();
  const [confirm, setConfirm] = useState(false);
  const keepRef = useRef<HTMLButtonElement>(null);
  const mine = questions.filter((q) => q.mine);
  return (
    <Group title="Your questions">
      <p className="profile-row__hint">
        You've asked {mine.length} {mine.length === 1 ? "question" : "questions"}. See their answers and reactions, or edit and take back an unanswered one from its ⋯ menu.
      </p>
      <div className="profile-actions">
        <button type="button" className="profile-see" onClick={() => dispatch({ type: "openMyQuestions" })}>
          See all your questions
        </button>
        <button type="button" className="profile-danger" disabled={mine.length === 0} onClick={() => setConfirm(true)}>
          Delete all my questions
        </button>
      </div>
      {confirm && (
        <Dialog
          role="alertdialog"
          title={`Delete all ${mine.length} of your questions?`}
          description="They'll be removed for everyone, with their answers and replies. This can't be undone."
          onDismiss={() => setConfirm(false)}
          initialFocus={keepRef}
        >
          <div className="dialog__actions">
            <button ref={keepRef} type="button" className="dialog__button" onClick={() => setConfirm(false)}>
              Keep them
            </button>
            <button
              type="button"
              className="dialog__button dialog__button--primary"
              onClick={() => {
                mine.forEach((q) => remove(q.id));
                setConfirm(false);
                toast.show({ title: "Your questions are deleted" });
              }}
            >
              Delete all
            </button>
          </div>
        </Dialog>
      )}
    </Group>
  );
}

function Chevron() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
