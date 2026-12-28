import type { ReactNode } from 'react'
import type { Variant } from '../engine/rules'

const Mate = ({ gourd, band }: { gourd: string; band: string }) => (
  <>
    <path d="M22 44Q8 92 50 94Q92 92 78 44Z" fill={gourd} />
    <path d="M30 56Q24 82 44 88" stroke="#fff" strokeOpacity="0.25" strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M19 66Q50 78 81 66L80 74Q50 86 20 74Z" fill={band} />
    <ellipse cx="50" cy="43" rx="31" ry="13" fill="#dfe3e6" stroke="#9aa3aa" strokeWidth="2" />
    <ellipse cx="50" cy="43" rx="24" ry="9" fill="#6f8f3a" />
    <path d="M40 43q5-5 10 0M52 46q6-5 11-1" stroke="#90ad52" strokeWidth="3" fill="none" />
    <path d="M55 44L78 6L88 3" stroke="#c7ccd1" strokeWidth="5.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M66 26L70 19" stroke="#d9a93a" strokeWidth="7" />
  </>
)

const Termo = (
  <>
    <path d="M33 30H67V90Q67 96 61 96H39Q33 96 33 90Z" fill="#8d99a3" />
    <path d="M39 34H46V90H39Z" fill="#c3ccd3" />
    <path d="M33 50H67V68H33Z" fill="#5aa9dd" />
    <path d="M33 56H67V62H33Z" fill="#fff" />
    <path d="M37 30V22H63V30Z" fill="#59636c" />
    <path d="M40 22V8Q40 4 44 4H56Q60 4 60 8V22Z" fill="#2c343b" />
    <path d="M67 38Q84 40 82 60T67 80" stroke="#59636c" strokeWidth="6" fill="none" />
  </>
)

const Plate = ({ children }: { children: ReactNode }) => (
  <>
    <circle cx="50" cy="50" r="47" fill="#f6f2e8" stroke="#cfc6b3" strokeWidth="2" />
    <circle cx="50" cy="50" r="34" fill="none" stroke="#ddd4c1" strokeWidth="2" />
    {children}
  </>
)

/** Fried dough with a hole in the middle, eaten on rainy days. */
const TortasFritas = (
  <Plate>
    {[
      [36, 40],
      [64, 42],
      [49, 64],
    ].map(([x, y], i) => (
      <g key={x} transform={`translate(${x} ${y}) rotate(${i * 50})`}>
        <path d="M-21 0Q-23-17-6-20T19-10Q25 6 12 17T-14 16Q-21 11-21 0Z" fill="#dda044" stroke="#b1742a" strokeWidth="2" />
        <path d="M-13-6q4-6 10-6M8 10q5-2 6-8M-10 9q2 3 5 3" stroke="#f3cb7d" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <circle r="4" fill="#f6f2e8" stroke="#b1742a" strokeWidth="2" />
      </g>
    ))}
    <path d="M30 28h.1M44 50h.1M68 34h.1M56 72h.1M72 52h.1M38 60h.1" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
  </Plate>
)

const Medialunas = (
  <Plate>
    {[
      { x: 40, y: 40, angle: -25 },
      { x: 58, y: 62, angle: 20 },
    ].map(({ x, y, angle }) => (
      <g key={x} transform={`translate(${x} ${y}) rotate(${angle})`}>
        <path d="M-28 12Q-26-20 0-20T28 12Q22 14 18 8Q12-2 0-2T-18 8Q-22 14-28 12Z" fill="#d28a35" stroke="#a2621d" strokeWidth="2" />
        <path d="M-17-10L-12 2M-6-18L-4-3M6-18L4-3M17-10L12 2" stroke="#a2621d" strokeWidth="2.5" />
        <path d="M-10-14Q0-18 10-14" stroke="#f6cf8a" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
    ))}
  </Plate>
)

/** Two biscuits with dulce de leche, seen from the side with a bite taken out. */
const Alfajor = ({ biscuit, edge }: { biscuit: string; edge: string }) => (
  <>
    <ellipse cx="50" cy="80" rx="46" ry="11" fill="#f6f2e8" stroke="#cfc6b3" strokeWidth="2" />
    <path d="M12 60H88V70Q88 78 78 78H22Q12 78 12 70Z" fill={biscuit} />
    <path d="M11 50H89V62H11Z" fill="#a8622a" />
    <path d="M14 56H86" stroke={edge} strokeWidth="7" strokeDasharray="3 5" />
    <path d="M12 52V42Q12 28 50 28T88 42V52Z" fill={biscuit} />
    <path d="M24 40Q36 33 52 33" stroke="#fff" strokeOpacity="0.35" strokeWidth="5" fill="none" strokeLinecap="round" />
  </>
)

/** The soda siphon of every bodegón. */
const Sifon = (
  <>
    <path d="M32 44Q32 34 42 32H58Q68 34 68 44V90Q68 96 62 96H38Q32 96 32 90Z" fill="#69b7d8" fillOpacity="0.9" />
    <path d="M32 58H68V90Q68 96 62 96H38Q32 96 32 90Z" fill="#3f93ba" />
    <path d="M38 42V88" stroke="#fff" strokeOpacity="0.6" strokeWidth="5" strokeLinecap="round" />
    <path d="M52 68h.1M58 78h.1M50 84h.1M60 64h.1" stroke="#d8f1fb" strokeWidth="4" strokeLinecap="round" />
    <path d="M41 32V18H59V32Z" fill="#c9ced3" stroke="#8b949c" strokeWidth="2" />
    <path d="M43 18V10H62L84 20V28L60 20Z" fill="#c9ced3" stroke="#8b949c" strokeWidth="2" />
    <path d="M43 12L20 22" stroke="#c0392f" strokeWidth="7" strokeLinecap="round" />
  </>
)

const TREATS: Record<Variant, ReactNode[]> = {
  uruguayo: [
    <Mate gourd="#7a4524" band="#4a2814" />,
    TortasFritas,
    <Alfajor biscuit="#4b2a1a" edge="#c9853f" />,
    Termo,
  ],
  argentino: [
    <Mate gourd="#a03b2a" band="#e0b04a" />,
    Medialunas,
    <Alfajor biscuit="#f0d9a6" edge="#fffaf0" />,
    Sifon,
  ],
}

/** What goes around with the cards, one thing in each gap between players. */
export const Treats = ({ variant }: { variant: Variant }) => (
  <>
    {TREATS[variant].map((treat, i) => (
      <svg key={i} className={`treat treat-${i}`} viewBox="0 0 100 100" aria-hidden>
        {treat}
      </svg>
    ))}
  </>
)
