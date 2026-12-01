/*
 * A line-art skyline for a city, drawn from its name.
 *
 * The drawing is decorative: a seeded random generator turns the slug into a
 * row of buildings with flat, gabled, domed or spired tops and a few windows,
 * so each city keeps the same silhouette on every visit. It does not depict the
 * real city and is always hidden from assistive technology.
 */

export type Building = {
  x: number;
  width: number;
  height: number;
  roof: 'flat' | 'gable' | 'dome' | 'spire' | 'step';
  windows: { x: number; y: number }[];
};

const seeded = (text: string) => {
  let h = 2166136261;
  for (const char of text) h = Math.imul(h ^ char.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
};

const ROOFS: Building['roof'][] = ['flat', 'flat', 'gable', 'dome', 'spire', 'step'];

export const skyline = (slug: string, width = 240, height = 120): Building[] => {
  const random = seeded(slug);
  const buildings: Building[] = [];
  let x = 4;
  while (x < width - 18) {
    const w = Math.min(14 + Math.floor(random() * 26), width - 4 - x);
    const h = 26 + Math.floor(random() * (height - 46));
    const roof = ROOFS[Math.floor(random() * ROOFS.length)] ?? 'flat';
    const windows: Building['windows'] = [];
    const columns = Math.max(1, Math.floor((w - 6) / 8));
    const rows = Math.max(1, Math.floor((h - 10) / 12));
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < columns; c += 1) {
        if (random() < 0.32) windows.push({ x: x + 5 + c * 8, y: height - h + 8 + r * 12 });
      }
    }
    buildings.push({ x, width: w, height: h, roof, windows });
    x += w + Math.floor(random() * 5);
  }
  return buildings;
};

export const roofPath = (b: Building, base: number) => {
  const top = base - b.height;
  const left = b.x;
  const right = b.x + b.width;
  const mid = b.x + b.width / 2;
  switch (b.roof) {
    case 'gable':
      return `M${left} ${top} L${mid} ${top - Math.min(14, b.width / 2)} L${right} ${top}`;
    case 'dome':
      return `M${left + 2} ${top} A${b.width / 2 - 2} ${b.width / 2 - 2} 0 0 1 ${right - 2} ${top}`;
    case 'spire':
      return `M${mid - 4} ${top} L${mid} ${top - 18} L${mid + 4} ${top}`;
    case 'step':
      return `M${left + 3} ${top} V${top - 6} H${right - 3} V${top}`;
    default:
      return '';
  }
};
