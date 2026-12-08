export function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="shrink-0">
      <rect width="32" height="32" rx="9" className="fill-sidebar-primary" />
      <path d="M16 27V16m0 7 6-4m-6 0-5-4m5 7-6-2m6-7 5-4" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="stroke-sidebar" />
      <path d="M14.8 15.4c-3.1-.1-5-2.1-5.2-5.2 3.2-.2 5.2 1.5 5.8 4.2m2.8-1.6c.8-3 3.1-4.4 6.1-3.7-.4 3.2-2.4 4.8-5.2 4.7m-8.8 5.3c-2.8-.6-4.2-2.7-3.7-5.4 3 .3 4.6 2 4.7 4.8m10.5.4c2.6-1.1 4.8-.3 6 2.2-2.4 1.9-4.8 1.6-6.5-.5" className="fill-sidebar" />
      <circle cx="7.2" cy="15.1" r="1" className="fill-sidebar" />
      <circle cx="23.1" cy="8.5" r="1" className="fill-sidebar" />
      <path d="M11.5 28h9" fill="none" strokeWidth="1.4" strokeLinecap="round" className="stroke-sidebar" />
    </svg>
  );
}