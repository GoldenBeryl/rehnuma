import { useState, type CSSProperties } from "react";
import type { MascotName } from "../data";
import { mascotDisplayName } from "../data";
import buddy from "../../assets/mascots/buddy.png";
import sage from "../../assets/mascots/sage.png";
import spark from "../../assets/mascots/spark.png";
import sprout from "../../assets/mascots/sprout.png";
import "./mascot.css";

/** The four mascot images, for places that animate a mascot themselves (e.g. the mood card). */
export const mascotImages: Record<MascotName, string> = { buddy, sage, spark, sprout };

export interface MascotProps {
  name: MascotName;
  /** Rendered height in px; width follows the image. */
  size?: number;
  /** Accessible description, e.g. "Sage waving". Defaults to the mascot's name. Pass "" for decorative use. */
  label?: string;
  /** Idle bob with a shadow that shrinks as the mascot rises. Off under reduced motion. */
  bob?: boolean;
  /** Squash briefly when pressed. Off under reduced motion. */
  squashOnTap?: boolean;
}

/**
 * One of the four clay mascots (Sage, Spark, Sprout, Buddy). All the 3D feel is
 * motion: idle bob, shrinking shadow and a tap squash. Wrap it in a button when
 * it is tappable; the mascot itself is just an image.
 */
export function Mascot({ name, size = 96, label, bob = true, squashOnTap = true }: MascotProps) {
  const [squashing, setSquashing] = useState(false);
  const alt = label ?? mascotDisplayName[name];
  // Stagger bob phases so a row of mascots doesn't move in lockstep.
  const style = { "--mascot-size": `${size}px`, "--bob-delay": `${bobDelay[name]}s` } as CSSProperties;

  return (
    <span
      className="mascot"
      data-bob={bob || undefined}
      data-squash={squashing || undefined}
      style={style}
      onPointerDown={squashOnTap ? () => setSquashing(true) : undefined}
      onAnimationEnd={(e) => {
        if (e.animationName === "mascot-squash") setSquashing(false);
      }}
    >
      <span className="mascot__shadow" aria-hidden="true" />
      <span className="mascot__body">
        <img className="mascot__img" src={mascotImages[name]} alt={alt} draggable={false} />
      </span>
    </span>
  );
}

const bobDelay: Record<MascotName, number> = { sage: 0, spark: -0.8, sprout: -1.6, buddy: -2.4 };
