/*
 * Renders the decorative line-art skyline of a city (see lib/skyline.ts).
 * With animate set, the outlines draw themselves once on load; under reduced
 * motion the finished drawing shows at once.
 */

import { roofPath, skyline } from '../lib/skyline';

type Props = { slug: string; className?: string; animate?: boolean; fill?: string };

export function Skyline({
  slug,
  className = 'h-24 w-full',
  animate = false,
  fill = 'var(--surface)',
}: Props) {
  const width = 240;
  const height = 120;
  const base = height - 2;
  const buildings = skyline(slug, width, height);
  return (
    <svg
      viewBox={`0 -20 ${width} ${height + 20}`}
      className={`${className} ${animate ? 'skyline-draw' : ''}`}
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMax meet"
    >
      <g
        fill="none"
        stroke="var(--line)"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {buildings.map((b) => (
          <g key={b.x}>
            <rect x={b.x} y={base - b.height} width={b.width} height={b.height} fill={fill} />
            {b.roof !== 'flat' ? <path d={roofPath(b, base)} fill={fill} /> : null}
            {b.windows.map((w) => (
              <path key={`${w.x}-${w.y}`} d={`M${w.x} ${w.y}h3`} strokeWidth="2" />
            ))}
          </g>
        ))}
        <path d={`M0 ${base} H${width}`} />
      </g>
    </svg>
  );
}
