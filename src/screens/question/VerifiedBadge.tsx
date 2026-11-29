/** Small "Verified" tick shown next to a teacher's name. */
export function VerifiedBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span className="verified-badge" title="Verified teacher">
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
        <path
          d="M8 1.2 9.7 2.6l2.2-.2.6 2.1 1.9 1.1-.8 2.1.8 2.1-1.9 1.1-.6 2.1-2.2-.2L8 14.8l-1.7-1.4-2.2.2-.6-2.1-1.9-1.1.8-2.1-.8-2.1 1.9-1.1.6-2.1 2.2.2Z"
          fill="currentColor"
        />
        <path d="m5.4 8.1 1.8 1.8 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {compact ? <span className="visually-hidden">Verified teacher</span> : "Verified teacher"}
    </span>
  );
}
