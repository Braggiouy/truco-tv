import type { ReactNode } from 'react'
import type { Variant } from '../engine/rules'
import './scene.css'

const range = (count: number) => Array.from({ length: count }, (_, i) => i)

/** The place where each version is played, behind everything else. Dimmed when there is text on top. */
export const Scene = ({ variant, dimmed = false }: { variant: Variant; dimmed?: boolean }) => (
  <div className={dimmed ? 'scene dimmed' : 'scene'} aria-hidden>
    <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMax slice">
      {SCENES[variant]}
    </svg>
  </div>
)

const at = (x: number, y: number, scale = 1) => `translate(${x} ${y}) scale(${scale})`

const Sky = ({ id, colors }: { id: string; colors: string[] }) => (
  <>
    <linearGradient id={id} x2="0" y2="1">
      {colors.map((color, i) => (
        <stop key={color} offset={i / (colors.length - 1)} stopColor={color} />
      ))}
    </linearGradient>
    <rect width="1920" height="760" fill={`url(#${id})`} />
  </>
)

/** Rows of windows inside a building. */
const Windows = ({ x, y, columns, rows, color }: Record<'x' | 'y' | 'columns' | 'rows', number> & { color: string }) => (
  <g fill={color}>
    {range(columns * rows).map((i) => (
      <rect key={i} x={x + (i % columns) * 22} y={y + Math.floor(i / columns) * 28} width="11" height="16" />
    ))}
  </g>
)

/** The sun of the flags: straight and wavy rays in turns. */
const SunOfMay = () => (
  <g transform={at(1590, 190)}>
    {range(16).map((i) => (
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

const PALM_FRONDS = [-165, -140, -110, -75, -40, -15, 12]
const Palm = ({ x, y, scale }: { x: number; y: number; scale: number }) => (
  <g transform={at(x, y, scale)}>
    <path d="M-13 0Q4-160-8-330H10Q26-160 15 0Z" fill="#8a6442" />
    <path d="M-9-50H15M-5-100H17M-4-150H17M-4-200H17M-5-250H15" stroke="#6b4a2e" strokeWidth="5" />
    {PALM_FRONDS.map((angle) => (
      <path
        key={angle}
        d="M0 0Q70-42 150 26Q74-6 0 14Z"
        fill={angle % 2 ? '#2f7d4a' : '#3f9a5c'}
        transform={`translate(1 -332) rotate(${angle})`}
      />
    ))}
  </g>
)

const PalacioSalvo = () => (
  <g transform={at(1800, 660)} fill="#cdb59a">
    <path d="M-125 0V-240H125V0Z" />
    <path d="M-125-240V-280H-85V-240ZM85-240V-280H125V-240Z" />
    <path d="M-125-280Q-105-325-85-280ZM85-280Q105-325 125-280Z" fill="#a98c70" />
    <path d="M-62-240V-400H62V-240Z" fill="#d8c2a8" />
    <path d="M-62-400V-428H-40V-400ZM40-400V-428H62V-400Z" />
    <path d="M-62-428Q-51-452-40-428ZM40-428Q51-452 62-428Z" fill="#a98c70" />
    <path d="M-36-400V-470H36V-400Z" />
    <path d="M-36-470Q0-545 36-470Z" fill="#a98c70" />
    <path d="M0-515V-575" stroke="#7a634d" strokeWidth="5" />
    <Windows x={-104} y={-215} columns={10} rows={7} color="#7e6a58" />
    <Windows x={-49} y={-380} columns={5} rows={5} color="#7e6a58" />
    <path d="M-125-240H125M-62-400H62" stroke="#a98c70" strokeWidth="7" />
  </g>
)

/** Candombe drum, played with one hand and one stick. */
const Drum = ({ x, width, stripes }: { x: number; width: number; stripes: string[] }) => (
  <g transform={at(x, 958, width)}>
    <path d="M-44-90Q-66 0-34 100H34Q66 0 44-90Z" fill={stripes[0]} />
    <path d="M-20-90Q-32 0-15 100H15Q32 0 20-90Z" fill={stripes[1]} />
    <path d="M-52-46Q0-28 52-46M-46 58Q0 76 46 58" stroke="#3b3b3b" strokeWidth="7" fill="none" />
    <ellipse cy="-90" rx="46" ry="15" fill="#f5ead2" stroke="#6b4a2e" strokeWidth="6" />
  </g>
)

const POCITOS = [
  [0, 210, '#e9dccb'],
  [80, 280, '#d8c4b1'],
  [170, 180, '#f0e6d8'],
  [270, 250, '#dfcdb9'],
  [355, 320, '#eee1d0'],
  [440, 200, '#d5c1ae'],
  [540, 260, '#e9dccb'],
] as const

const Uruguay = (
  <>
    <Sky id="sky-uy" colors={['#5fb4e2', '#a9dbf0', '#fdeac2']} />
    <SunOfMay />
    <g fill="#fff" opacity="0.85">
      <path d="M560 170a34 34 0 0 1 60-24a44 44 0 0 1 82 8a28 28 0 0 1 12 54H574a24 24 0 0 1-14-38Z" />
      <path d="M1290 110a26 26 0 0 1 46-18a34 34 0 0 1 62 6a22 22 0 0 1 8 42H1300a18 18 0 0 1-10-30Z" />
    </g>
    {POCITOS.map(([x, height, color]) => (
      <g key={x}>
        <rect x={x} y={660 - height} width="92" height={height} fill={color} />
        <Windows x={x + 9} y={675 - height} columns={4} rows={Math.floor((height - 20) / 28)} color="#8fa9b8" />
      </g>
    ))}
    <PalacioSalvo />
    <rect y="655" width="1920" height="170" fill="#4f97bd" />
    <path
      d="M40 700h120M300 735h160M620 695h110M900 740h140M1250 705h120M1480 740h170M1720 700h130M120 775h150M1560 785h120"
      stroke="#a9d6e8"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <g transform={at(1490, 700)}>
      <path d="M0-95V-8H58Z" fill="#fff" />
      <path d="M-6-80V-8H-42Z" fill="#f3efe6" />
      <path d="M-55 0H68L48 24H-38Z" fill="#c0463a" />
    </g>
    <rect y="805" width="1920" height="42" fill="#c78f80" />
    <path d="M0 805H1920" stroke="#dcaa9b" strokeWidth="9" />
    <rect y="847" width="1920" height="233" fill="#e2cfb9" />
    <path
      d={range(14).map((i) => `M${i * 160 - 60} 1080L${i * 130 + 60} 847`).join('') + 'M0 910H1920M0 990H1920'}
      stroke="#c9b096"
      strokeWidth="5"
    />
    <Palm x={1450} y={850} scale={1.05} />
    <Palm x={48} y={850} scale={1.25} />
    <Drum x={1660} width={0.8} stripes={['#2c6fb0', '#f6c033']} />
    <Drum x={1760} width={0.95} stripes={['#c0392f', '#f7f3ea']} />
    <Drum x={1868} width={1.1} stripes={['#2f7d4a', '#f6c033']} />
  </>
)

const Obelisco = () => (
  <g transform={at(1640, 800)}>
    <path d="M-34 0L-25-520L0-575L25-520L34 0Z" fill="#f4f1ea" />
    <path d="M0-575L25-520L34 0H8Z" fill="#cfcabf" />
    <path d="M-8-500H-1V-484H-8ZM5-500H12V-484H5Z" fill="#6c7683" />
    <path d="M-62 0V-26H62V0Z" fill="#dcd7cb" />
  </g>
)

interface HouseProps {
  x: number
  width: number
  height: number
  wall: string
  trim: string
  shutters: string
}

/** A Caminito house: painted corrugated metal, each window its own color. */
const House = ({ x, width, height, wall, trim, shutters }: HouseProps) => (
  <g transform={at(x, 840 - height)}>
    <rect width={width} height={height} fill={wall} />
    <path
      d={range(Math.floor(width / 14)).map((i) => `M${i * 14 + 7} 0V${height}`).join('')}
      stroke="#000"
      strokeOpacity="0.13"
      strokeWidth="4"
    />
    <rect x="-6" y="-14" width={width + 12} height="20" fill={trim} />
    <rect y={height / 2 - 6} width={width} height="12" fill={trim} />
    {[height * 0.13, height * 0.6].map((y) =>
      range(Math.floor(width / 85)).map((i) => (
        <g key={`${y}-${i}`} transform={at(22 + i * 85, y)}>
          <rect width="50" height={height * 0.27} fill="#26384a" />
          <path d={`M0 0H14V${height * 0.27}H0ZM36 0H50V${height * 0.27}H36Z`} fill={shutters} />
          <rect x="-4" y="-4" width="58" height={height * 0.27 + 8} fill="none" stroke={trim} strokeWidth="7" />
        </g>
      )),
    )}
  </g>
)

const Jacaranda = ({ x, y }: { x: number; y: number }) => (
  <g transform={at(x, y)}>
    <path d="M-14 0Q-4-90-10-170L-60-240L-46-248L0-190L44-250L58-240L14-165Q8-80 18 0Z" fill="#5d4637" />
    <g fill="#8d6cc4">
      <circle cx="-75" cy="-255" r="66" />
      <circle cx="75" cy="-260" r="70" />
      <circle cy="-315" r="86" />
    </g>
    <g fill="#a98adb">
      <circle cx="-90" cy="-285" r="38" />
      <circle cx="52" cy="-300" r="42" />
      <circle cx="-15" cy="-355" r="44" />
    </g>
  </g>
)

const StreetLamp = ({ x, y }: { x: number; y: number }) => (
  <g transform={at(x, y)}>
    <path d="M-7 0L-4-300H4L7 0ZM-22 0V-18H22V0Z" fill="#20282f" />
    <path d="M-26-372H26L17-302H-17Z" fill="#ffe09a" stroke="#20282f" strokeWidth="6" />
    <path d="M-32-372L0-402L32-372Z" fill="#20282f" />
  </g>
)

const Bandoneon = () => (
  <g transform={`${at(1715, 975)} rotate(-6)`}>
    <path d={`M-85-58${range(8).map((i) => `L${-75 + i * 21}-72L${-64 + i * 21}-56`).join('')}L85 58${range(8).map((i) => `L${75 - i * 21} 72L${64 - i * 21} 56`).join('')}Z`} fill="#b3262b" />
    <path d={range(8).map((i) => `M${-75 + i * 21}-70V70`).join('')} stroke="#f0d9a8" strokeWidth="4" />
    <path d="M-155-72H-84V72H-155ZM84-72H155V72H84Z" fill="#2a1d18" stroke="#d9b45c" strokeWidth="5" />
    <g fill="#f5efe0">
      {range(12).map((i) => (
        <circle key={i} cx={104 + (i % 3) * 16} cy={-45 + Math.floor(i / 3) * 30} r="5.5" />
      ))}
      {range(12).map((i) => (
        <circle key={i} cx={-136 + (i % 3) * 16} cy={-45 + Math.floor(i / 3) * 30} r="5.5" />
      ))}
    </g>
  </g>
)

const Argentina = (
  <>
    <Sky id="sky-ar" colors={['#5d9fd6', '#b9d9ee', '#fbd3a6']} />
    <g>
      {range(25).map((i) => (
        <path
          key={i}
          d="M-26 0H26L0 56Z"
          fill={i % 2 ? '#ffffff' : '#74acdf'}
          transform={at(i * 80, 34 + Math.sin((i / 24) * Math.PI) * 40)}
        />
      ))}
      <path d="M0 34Q960 114 1920 34" stroke="#40566b" strokeWidth="4" fill="none" />
    </g>
    <g fill="#9fb2c6">
      <path d="M1380 800V430H1480V480H1560V800ZM1700 800V400H1790V800Z" />
      <path d="M520 800V470H640V520H760V800Z" />
    </g>
    <Windows x={1392} y={450} columns={4} rows={12} color="#e8d9b0" />
    <Windows x={1712} y={425} columns={3} rows={13} color="#e8d9b0" />
    <Obelisco />
    <House x={0} width={190} height={440} wall="#f2b632" trim="#1f6fb2" shutters="#c8372d" />
    <House x={190} width={180} height={370} wall="#2f8f83" trim="#f4e3b2" shutters="#f2b632" />
    <House x={370} width={190} height={460} wall="#cf4436" trim="#f2c94c" shutters="#2f8f83" />
    <House x={1790} width={190} height={400} wall="#3179ba" trim="#f2c94c" shutters="#cf4436" />
    <rect y="795" width="1920" height="285" fill="#7f8790" />
    <path
      d={range(6)
        .flatMap((row) => range(25).map((i) => `M${i * 84 - (row % 2) * 42} ${878 + row * 40}q42-34 84 0`))
        .join('')}
      stroke="#666e78"
      strokeWidth="6"
      fill="none"
    />
    <Jacaranda x={1440} y={850} />
    <StreetLamp x={1545} y={870} />
    <Bandoneon />
  </>
)

const SCENES: Record<Variant, ReactNode> = { uruguayo: Uruguay, argentino: Argentina }
