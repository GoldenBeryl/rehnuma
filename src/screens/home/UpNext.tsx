import { useId } from "react";
import { useNow } from "../../clock/clock";
import { timetable } from "../../data";
import { selectionForRoom } from "../../campus/mapLink";
import { useNav } from "../../nav/NavProvider";
import { formatClassTime, jumuahBreak, upNext, type JumuahBreak, type UpcomingClass } from "../../schedule/schedule";
import { Mascot } from "../../components/Mascot";
import { SpeechBubble } from "../../components/SpeechBubble";
import "./up-next.css";

/**
 * Home's "Up next": the next two or three classes as a row of tiles (day, time, course, room),
 * rolling forward to the next teaching day. A tile opens its room on the map.
 */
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

      <ol className="up-next__grid" data-count={before.length + after.length + (jumuah ? 1 : 0)}>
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
  const [time, meridiem] = splitTime(item.startsAt);
  const when = item.isNow ? "Now" : item.dayLabel;
  return (
    <li className="class-tile" data-now={item.isNow || undefined}>
      <button
        type="button"
        className="class-tile__button"
        aria-label={`${entry.course}, ${when} ${formatClassTime(item.startsAt)} until ${formatClassTime(item.endsAt)}. Room ${entry.room}, ${entry.block}-Block`}
        onClick={() => dispatch({ type: "openMap", select: selectionForRoom(entry.room) })}
      >
        <span className="class-tile__day">
          {item.isNow && <span className="up-next__live-dot" aria-hidden="true" />}
          {when}
          {item.isNow && <span className="visually-hidden">, {item.dayLabel}</span>}
        </span>
        <span className="class-tile__time">
          {time}
          <span className="class-tile__meridiem"> {meridiem}</span>
        </span>
        <span className="class-tile__course">{entry.course}</span>
        <span className="class-tile__room">
          <PinIcon />
          {entry.room}
          <span className="class-tile__block"> · {entry.block}-Block</span>
        </span>
      </button>
    </li>
  );
}

/** Friday's prayer break, quieter than a class: a dashed tile with no room to open. */
function JumuahRow({ item }: { item: JumuahBreak }) {
  const [time, meridiem] = splitTime(item.startsAt);
  return (
    <li className="class-tile class-tile--break">
      <div className="class-tile__button">
        <span className="class-tile__day">{item.dayLabel}</span>
        <span className="class-tile__time">
          {time}
          <span className="class-tile__meridiem"> {meridiem}</span>
        </span>
        <span className="class-tile__course">Jumu'ah break</span>
        <span className="class-tile__room">
          Until {formatClassTime(item.endsAt)} · {item.place}
        </span>
      </div>
    </li>
  );
}

/** "8:30 AM" → ["8:30", "AM"], so the hour can be big and the AM small. */
function splitTime(date: Date): [string, string] {
  const [time, meridiem = ""] = formatClassTime(date).split(" ");
  return [time, meridiem];
}

function PinIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 14.5s4.5-4.2 4.5-8a4.5 4.5 0 0 0-9 0c0 3.8 4.5 8 4.5 8Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="8" cy="6.5" r="1.6" fill="currentColor" />
    </svg>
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
