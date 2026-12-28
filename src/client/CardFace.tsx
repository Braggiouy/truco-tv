import type { ReactNode } from 'react'
import type { Card, Rank, Suit } from '../engine/cards'
import { cardName } from './texts'

const INK: Record<Suit, string> = { oro: '#b97a00', copa: '#c22f2a', espada: '#1f5fa8', basto: '#2f7a35' }

/** Spanish cards break the frame a different number of times per suit, so you can tell it from a sliver. */
const FRAME_BREAKS: Record<Suit, number[]> = { oro: [], copa: [50], espada: [38, 62], basto: [30, 50, 70] }

const PIPS: Record<Suit, ReactNode> = {
  oro: (
    <>
      <circle r="11" fill="#f3b61f" stroke="#b97a00" strokeWidth="1.5" />
      <circle r="6.5" fill="none" stroke="#b97a00" strokeWidth="1.5" />
      <circle r="2.8" fill="#c22f2a" />
    </>
  ),
  copa: (
    <>
      <path d="M-9-11H9C9-1 5 3 2 4V8H7V12H-7V8H-2V4C-5 3-9-1-9-11Z" fill="#d8413a" stroke="#8f1d1a" strokeWidth="1.2" />
      <path d="M-8.6-7H8.6L8-3.5H-8Z" fill="#f3b61f" />
    </>
  ),
  espada: (
    <>
      <path d="M0-13L3-8V4H-3V-8Z" fill="#8fc0ea" stroke="#1f5fa8" strokeWidth="1.2" />
      <path d="M-7 4H7V7H-7Z" fill="#f3b61f" stroke="#b97a00" />
      <path d="M-1.8 7H1.8V13H-1.8Z" fill="#c22f2a" />
    </>
  ),
  basto: (
    <g transform="rotate(28)">
      <path d="M-4-4L-7.5-6.5M4.2-1L7.5-3.5M-3 3.5L-6 1.5" stroke="#6b4320" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M-2 13L-5-6C-5.5-11-3-13 0-13S5.5-11 5-6L2 13Z" fill="#b0763c" stroke="#6b4320" strokeWidth="1.2" />
      <path d="M-4.9-7C-3-4.5 3-4.5 4.9-7L4.4-2.5C2-0.8-2-0.8-4.4-2.5Z" fill="#4d9a45" />
    </g>
  ),
}

const CORNERS = [
  [31, 43],
  [69, 43],
  [31, 111],
  [69, 111],
]
const SIDES = [
  [31, 77],
  [69, 77],
]
const CENTER = [50, 77]

/** Pip centers and scale for each rank that isn't a figure. */
const LAYOUTS: Partial<Record<Rank, { scale: number; at: number[][] }>> = {
  1: { scale: 2.6, at: [CENTER] },
  2: { scale: 1.6, at: [[50, 47], [50, 107]] },
  3: { scale: 1.3, at: [[50, 39], CENTER, [50, 115]] },
  4: { scale: 1.2, at: CORNERS },
  5: { scale: 1.2, at: [...CORNERS, CENTER] },
  6: { scale: 1.1, at: [...CORNERS, ...SIDES] },
  7: { scale: 1.05, at: [...CORNERS, ...SIDES, [50, 60]] },
}

/** From the deck Heraclio Fournier printed in 1878, without its frame and numbers. */
const FIGURES = import.meta.glob<string>('./figures/*.webp', { eager: true, query: '?url', import: 'default' })

// Fetched beforehand, so a figure is never thrown as a blank card.
for (const url of Object.values(FIGURES)) new Image().src = url

export function CardFace({ card }: { card: Card }) {
  const ink = INK[card.suit]
  const pips = LAYOUTS[card.rank]
  const index = (
    <text x="17" y="26" fill={ink} fontSize={card.rank >= 10 ? 14 : 17} fontWeight="800" textAnchor="middle" stroke="#fffef9" strokeWidth="4" paintOrder="stroke">
      {card.rank}
    </text>
  )
  return (
    <svg className="card" viewBox="0 0 100 154" role="img" aria-label={cardName(card)}>
      <rect width="100" height="154" rx="7" fill="#fffef9" />
      {!pips && (
        <image href={FIGURES[`./figures/${card.suit}-${card.rank}.webp`]} x="11" y="14" width="78" height="132" />
      )}
      <rect x="6" y="6" width="88" height="142" rx="3" fill="none" stroke={ink} strokeWidth="1.6" />
      {FRAME_BREAKS[card.suit].map((x) => (
        <path key={x} d={`M${x - 4} 6H${x + 4}M${x - 4} 148H${x + 4}`} stroke="#fffef9" strokeWidth="3" />
      ))}
      {index}
      <g transform="rotate(180 50 77)">{index}</g>
      {pips?.at.map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${pips.scale})`}>
          {PIPS[card.suit]}
        </g>
      ))}
    </svg>
  )
}
