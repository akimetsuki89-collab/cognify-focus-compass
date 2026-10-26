export function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="shrink-0">
      <rect width="32" height="32" rx="9" className="fill-sidebar-primary" />
      <circle cx="16" cy="16" r="7.5" fill="none" strokeWidth="2.5" className="stroke-sidebar" />
      <circle cx="16" cy="16" r="2.8" className="fill-sidebar" />
      <path d="M16 4.5v3M16 24.5v3M4.5 16h3M24.5 16h3" strokeWidth="2" strokeLinecap="round" className="stroke-sidebar" />
    </svg>
  );
}
