export default function StatusBadge({ variant = 'neutral', label }) {
  const variantClass =
    variant === 'neutral' ? 'status-badge' : `status-badge status-badge--${variant}`;

  return (
    <span className={variantClass}>
      <span className="status-dot" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
