const GROUP = 5
/** A square and its diagonal, the way points are laid out with matches. Each match ends at its head. */
const STICKS = [
  [6, 38, 6, 8],
  [10, 5, 40, 5],
  [44, 9, 44, 39],
  [40, 43, 10, 43],
  [11, 38, 39, 10],
]

/** Points won so far, malas above and buenas below. */
export function Matchsticks({ points, target }: { points: number; target: number }) {
  const half = target / 2
  return (
    <div className="matches" aria-hidden>
      <Groups points={Math.min(points, half)} total={half} />
      <hr />
      <Groups points={Math.max(points - half, 0)} total={half} />
    </div>
  )
}

function Groups({ points, total }: { points: number; total: number }) {
  return (
    <div>
      {Array.from({ length: Math.ceil(total / GROUP) }, (_, group) => (
        <svg key={group} viewBox="0 0 50 48">
          {STICKS.slice(0, Math.max(points - group * GROUP, 0)).map(([x1, y1, x2, y2], i) => (
            <g key={i}>
              <line {...{ x1, y1, x2, y2 }} stroke="var(--match-wood)" strokeWidth="3" />
              <circle cx={x2} cy={y2} r="3.4" fill="var(--match-head)" />
            </g>
          ))}
        </svg>
      ))}
    </div>
  )
}
