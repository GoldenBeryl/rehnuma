import { useId } from "react";
import { useNow } from "../../clock/clock";
import { timetable } from "../../data";
import { selectionForRoom } from "../../campus/mapLink";
import { useNav } from "../../nav/NavProvider";
import { formatClassTime, jumuahBreak, upNext, type JumuahBreak, type UpcomingClass } from "../../schedule/schedule";
import { Mascot } from "../../components/Mascot";
import { SpeechBubble } from "../../components/SpeechBubble";
import "./up-next.css";

/** Home's "Up next": the next two or three classes, rolling forward to the next teaching day. */
export function UpNext() {
  const now = useNow();
  const headingId = useId();
  const { classes, doneForToday } = upNext(timetable, now);
  const jumuah = jumuahBreak(classes, now);
  // The break slots in by time among the classes (after Friday's last class).
  const before = jumuah ? classes.filter((c) => c.startsAt < jumuah.startsAt) : classes;
  const after = jumuah ? classes.filter((c) => c.startsAt >= jumuah.startsAt) : [];

  return (
    <div role="region" aria-labelledby={headingId} className="up-next">
      <div className="up-next__header">
        <h2 id={headingId} className="up-next__title">
          Up next
        </h2>
        {classes[0] && <span className="up-next__when">{summary(classes[0])}</span>}
      </div>

      {doneForToday && (
        <div className="up-next__done">
          <span className="up-next__done-mascot" aria-hidden="true">
            <Mascot name="sage" size={58} label="" squashOnTap={false} expression="wave" />
          </span>
          <div className="up-next__done-text">
            <SpeechBubble tail="left">{goodbye(now, classes[0])}</SpeechBubble>
            <p>
              <strong>Done for today.</strong> {doneNote(now)}
            </p>
          </div>
        </div>
      )}

      <ol className="up-next__list">
        {before.map((c) => (
          <ClassRow key={`${c.entry.id}-${c.startsAt.getTime()}`} item={c} />
        ))}
        {jumuah && <JumuahRow item={jumuah} />}
        {after.map((c) => (
          <ClassRow key={`${c.entry.id}-${c.startsAt.getTime()}`} item={c} />
        ))}
      </ol>
    </div>
  );
}

function ClassRow({ item }: { item: UpcomingClass }) {
  const { dispatch } = useNav();
  const { entry } = item;
  return (
    <li className="up-next__row">
      <div className="up-next__time">
        <span className="up-next__start">{formatClassTime(item.startsAt)}</span>
        <span className="up-next__day" data-now={item.isNow || undefined}>
          {item.isNow ? (
            <>
              <span className="up-next__live-dot" aria-hidden="true" />
              Now<span className="visually-hidden">, {item.dayLabel}</span>
            </>
          ) : (
            item.dayLabel
          )}
        </span>
      </div>
      <div className="up-next__course">
        <span className="up-next__name">{entry.course}</span>
        <span className="up-next__meta">
          Until {formatClassTime(item.endsAt)}
        </span>
      </div>
      <button
        type="button"
        className="room-chip"
        aria-label={`Room ${entry.room}, ${entry.block}-Block`}
        onClick={() => dispatch({ type: "openMap", select: selectionForRoom(entry.room) })}
      >
        <span className="room-chip__room">{entry.room}</span>
        <span className="room-chip__block">{entry.block}-Block</span>
      </button>
    </li>
  );
}

/** Friday's prayer break, quieter than a class: no room chip, just where it is. */
function JumuahRow({ item }: { item: JumuahBreak }) {
  return (
    <li className="up-next__row up-next__row--break">
      <div className="up-next__time">
        <span className="up-next__start">{formatClassTime(item.startsAt)}</span>
        <span className="up-next__day">{item.dayLabel}</span>
      </div>
      <div className="up-next__course">
        <span className="up-next__name">Jumu'ah break</span>
        <span className="up-next__meta">
          Until {formatClassTime(item.endsAt)} · {item.place}
        </span>
      </div>
      <span className="up-next__break-icon" aria-hidden="true">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 20h16M6 20v-7a6 6 0 0 1 12 0v7M12 7V4M10.5 4.5h3" />
          <path d="M10 20v-3a2 2 0 0 1 4 0v3" />
        </svg>
      </span>
    </li>
  );
}

/** A short "when" line beside the heading, e.g. "Monday" when rolling past the weekend. */
function summary(first: UpcomingClass): string {
  if (first.isNow) return "Class in progress";
  if (first.dayLabel === "Today") return `Starts ${formatClassTime(first.startsAt)}`;
  return `From ${first.dayLabel.toLowerCase() === "tomorrow" ? "tomorrow" : first.dayLabel}`;
}

/** The mascot's goodbye once classes are over: rest late at night, otherwise when it'll see you. */
function goodbye(now: Date, next: UpcomingClass | undefined): string {
  if (now.getHours() >= 21 || now.getHours() < 5) return "Sleep well!";
  if (!next || next.dayLabel === "Tomorrow") return "See you tomorrow!";
  return `See you ${next.dayLabel}!`;
}

function doneNote(now: Date): string {
  return now.getHours() < 21 ? "Library's open till 9 if you want a quiet hour." : "Rest well. Here's what's first next time.";
}
