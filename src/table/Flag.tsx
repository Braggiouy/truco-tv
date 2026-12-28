import type { ReactNode } from 'react'
import type { Variant } from '../engine/rules'

const SUN_RAYS = Array.from({ length: 16 }, (_, i) => i)

/** The sun of both flags: straight and wavy rays in turns. */
export const SunOfMay = ({ transform }: { transform: string }) => (
  <g transform={transform}>
    {SUN_RAYS.map((i) => (
      <path
        key={i}
        d={i % 2 ? 'M-9-80Q6-100-5-118T0-150Q12-118 5-104T9-80Z' : 'M-11-80L0-158L11-80Z'}
        fill="#f6b52e"
        transform={`rotate(${i * 22.5})`}
      />
    ))}
    <circle r="80" fill="#fccb45" stroke="#e59a1c" strokeWidth="5" />
    <path d="M-34-14H-14M14-14H34M0-8V14M-20 32Q0 46 20 32" stroke="#b86d10" strokeWidth="6" fill="none" strokeLinecap="round" />
  </g>
)

const FLAGS: Record<Variant, ReactNode> = {
  uruguayo: (
    <>
      <path d="M0 10H90M0 23.3H90M0 36.7H90M0 50H90" stroke="#0038a8" strokeWidth="6.7" />
      <path d="M0 0H33.3V33.3H0Z" fill="#fff" />
      <SunOfMay transform="translate(16.7 16.7) scale(0.09)" />
    </>
  ),
  argentino: (
    <>
      <path d="M0 10H90M0 50H90" stroke="#74acdf" strokeWidth="20" />
      <SunOfMay transform="translate(45 30) scale(0.057)" />
    </>
  ),
}

/** The flag of the country, 90 by 60. */
export const Flag = ({ variant }: { variant: Variant }) => (
  <>
    <path d="M0 0H90V60H0Z" fill="#fff" />
    {FLAGS[variant]}
  </>
)
