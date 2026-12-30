// Solid blocks drawn from coordinates: the same building block as the 12-step staircase.
type Block = [x: number, y: number, z: number, lifted?: 1];

const U = 40;
const at = (x: number, y: number, z: number) => `${((x - y) * 0.866 * U).toFixed(1)},${(((x + y) / 2 - z) * U).toFixed(1)}`;

const scenes: Record<string, { floor: number; blocks: Block[] }> = {
  // one block above an empty plot
  idea: { floor: 4, blocks: [[1.5, 1.5, 1.3, 1]] },
  // three options, side by side
  invest: { floor: 4, blocks: [[0, 3, 0], [1.5, 1.5, 0], [1.5, 1.5, 1], [3, 0, 0], [3, 0, 1], [3, 0, 2], [3, 0, 3, 1]] },
  // a working whole, with the one part that needs fixing lifted out
  business: {
    floor: 4,
    blocks: [0, 1, 2].flatMap((z) => [0.5, 1.5, 2.5].flatMap((x) => [0.5, 1.5, 2.5].map((y): Block => (x === 2.5 && y === 2.5 && z === 2 ? [x, y, 2.9, 1] : [x, y, z])))),
  },
};

export default function Blocks({ scene }: { scene: string }) {
  const { floor, blocks } = scenes[scene];
  const lines = Array.from({ length: floor + 1 }, (_, i) => i);
  const sorted = [...blocks].sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]);
  return (
    <svg className="blocks" viewBox="-146 -124 292 292" aria-hidden="true">
      <path className="plot" d={lines.map((i) => `M${at(i, 0, 0)}L${at(i, floor, 0)}M${at(0, i, 0)}L${at(floor, i, 0)}`).join("")} />
      {sorted.map(([x, y, z, lifted]) => (
        <g key={`${x}${y}${z}`} className={lifted && "lifted"}>
          <polygon className="top" points={[at(x, y, z + 1), at(x + 1, y, z + 1), at(x + 1, y + 1, z + 1), at(x, y + 1, z + 1)].join(" ")} />
          <polygon className="left" points={[at(x, y + 1, z + 1), at(x + 1, y + 1, z + 1), at(x + 1, y + 1, z), at(x, y + 1, z)].join(" ")} />
          <polygon className="right" points={[at(x + 1, y, z + 1), at(x + 1, y + 1, z + 1), at(x + 1, y + 1, z), at(x + 1, y, z)].join(" ")} />
        </g>
      ))}
    </svg>
  );
}
