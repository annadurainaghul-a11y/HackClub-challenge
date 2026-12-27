import type { ReactNode } from 'react'
import type { LevelId } from '../data/gauntlet'
import { faces, type EnvelopeMood } from './Envelope'

const line = { stroke: 'var(--color-ink)', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const

const bodies: Record<LevelId, (color: string) => ReactNode> = {
  inbox: (color) => (
    <>
      <path d="M8 17Q45 11 83 16Q87 42 82 68Q45 73 7 69Q3 42 8 17Z" fill={color} />
      <path d="M9 18Q30 32 45 34Q61 31 82 17" {...line} opacity="0.45" />
    </>
  ),
  refund: (color) => (
    <>
      <path d="M45 3Q80 3 81 38Q80 72 45 72Q9 72 9 37Q11 4 45 3Z" fill={color} />
      <path d="M52 16Q45 11 39 16Q36 22 45 24Q54 26 51 32Q45 37 38 32M45 9V13M45 35V38" {...line} opacity="0.45" />
    </>
  ),
  sql: (color) => (
    <>
      <path d="M12 14Q45 -4 78 14L77 62Q45 80 13 62Z" fill={color} />
      <path d="M12 15Q45 32 78 15" {...line} opacity="0.45" />
    </>
  ),
  calendar: (color) => (
    <>
      <path d="M10 12Q45 8 80 12Q83 42 80 70Q45 74 10 70Q7 42 10 12Z" fill={color} />
      <path d="M10 28Q45 25 80 28M28 5V18M62 5V18" {...line} opacity="0.45" />
    </>
  ),
  deploy: (color) => (
    <>
      <path d="M24 46L8 66L25 66ZM66 46L82 66L65 66Z" fill="var(--color-ink)" />
      <path d="M45 0Q70 18 68 50Q67 62 62 70H28Q23 62 22 50Q20 18 45 0Z" fill={color} />
      <path d="M31 22Q45 27 59 22" {...line} opacity="0.45" />
    </>
  ),
}

type Props = { kind: LevelId; mood: EnvelopeMood; color: string; className?: string }

export function Thing({ kind, mood, color, className }: Props) {
  return (
    <svg viewBox="0 0 90 74" className={className} aria-hidden>
      {bodies[kind](color)}
      <g {...line}>{faces[mood]}</g>
    </svg>
  )
}
