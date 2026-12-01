/*
 * The Citymatch mark: three line-art buildings, the middle one tallest, like
 * the winner on a podium. Decorative; the text beside it carries the name.
 */

export function LogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false">
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="11"
        fill="var(--p-climate)"
        stroke="var(--line)"
        strokeWidth="1.5"
      />
      <path
        d="M8 31V20h7v11M15 31V10h9v21M24 31V16h8v15M6 31h28"
        fill="none"
        stroke="var(--line)"
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M18 14h3M18 18h3M18 22h3M27 20h2M27 24h2M10.5 24h2"
        stroke="var(--line)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
