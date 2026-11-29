import "./skeleton.css";

/**
 * Placeholder question cards for a list's first load. Put it inside the
 * container that carries `aria-busy`; screen readers hear only `label`.
 * The shimmer stops under reduced motion and the shapes stay still.
 */
export function SkeletonCards({ count = 3, label = "Loading questions" }: { count?: number; label?: string }) {
  return (
    <div className="skeleton-list">
      <span className="visually-hidden">{label}</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="skeleton-card" aria-hidden="true">
          <span className="skeleton-card__row">
            <span className="skeleton skeleton--dot" />
            <span className="skeleton skeleton--tag" />
          </span>
          <span className="skeleton skeleton--line skeleton--wide" />
          <span className="skeleton skeleton--line" style={{ width: i % 2 ? "58%" : "72%" }} />
          <span className="skeleton skeleton--line skeleton--short" />
        </div>
      ))}
    </div>
  );
}
