/*
 * One consistent set of line icons (24 px grid, 1.8 px round strokes) used by
 * the home sections. Decorative: the text beside each icon carries the meaning.
 */

const PATHS = {
  sliders: 'M4 7h9M17 7h3M4 17h3M11 17h9M13 4v6M7 14v6',
  podium: 'M3 20V13h5v7M8 20V6h8v14M16 20v-9h5v9M2 20h20',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  briefcase: 'M3 8h18v11H3zM9 8V5h6v3M3 13h18',
  home: 'M4 11l8-7 8 7M6 10v10h12V10M10 20v-5h4v5',
  leaf: 'M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19c3-5 6-8 10-10',
  up: 'M12 19V5M5 12l7-7 7 7',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, className = 'h-6 w-6' }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path
        d={PATHS[name]}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
