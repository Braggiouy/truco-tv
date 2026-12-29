import { halvesOf } from '../engine/rules'

const GROUP = 5
/** A square and its diagonal, the way points are laid out with matches. Each match ends at its head. */
const STICKS = [
  [6, 38, 6, 8],
  [10, 5, 40, 5],
  [44, 9, 44, 39],
  [40, 43, 10, 43],
  [11, 38, 39, 10],
]

/** The score laid out with matches, malas above and buenas below. */
export function Matchsticks({ points, target }: { points: number; target: number }) {
  const [first, second] = halvesOf(target)
  return (
    <div className={`matches to-${target}`} aria-hidden>
      <Groups points={Math.min(points, first)} total={first} />
      {second && (
        <>
          <p>buenas</p>
          <Groups points={Math.max(points - first, 0)} total={second} />
        </>
      )}
    </div>
  )
}

function Groups({ points, total }: { points: number; total: number }) {
  return (
    <div>
      {Array.from({ length: total / GROUP }, (_, group) => (
        <svg key={group} viewBox="0 0 50 48">
          {STICKS.map(([x1, y1, x2, y2], i) =>
            group * GROUP + i < points ? (
              <g key={i} className="match">
                <line {...{ x1, y1, x2, y2 }} stroke="var(--match-wood)" strokeWidth="3.6" strokeLinecap="round" />
                <circle cx={x2} cy={y2} r="3.8" fill="var(--match-head)" />
              </g>
            ) : null,
          )}
        </svg>
      ))}
    </div>
  )
}
