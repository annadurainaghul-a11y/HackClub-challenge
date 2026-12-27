export type EnvelopeMood = 'calm' | 'noticed' | 'scared' | 'asleep'

export const faces: Record<EnvelopeMood, React.ReactNode> = {
  calm: (
    <>
      <circle cx="33" cy="45" r="3.5" fill="var(--color-ink)" />
      <circle cx="57" cy="45" r="3.5" fill="var(--color-ink)" />
      <path d="M39 53Q45 58 51 53" />
    </>
  ),
  noticed: (
    <>
      <circle cx="33" cy="44" r="4.5" fill="var(--color-ink)" />
      <circle cx="57" cy="44" r="4.5" fill="var(--color-ink)" />
      <path d="M38 52Q45 62 52 52Z" fill="var(--color-ink)" />
    </>
  ),
  scared: (
    <>
      <circle cx="32" cy="43" r="6" fill="white" />
      <circle cx="58" cy="43" r="6" fill="white" />
      <circle cx="32" cy="44" r="1.5" fill="var(--color-ink)" />
      <circle cx="58" cy="44" r="1.5" fill="var(--color-ink)" />
      <ellipse cx="45" cy="57" rx="4" ry="5" fill="var(--color-ink)" />
    </>
  ),
  asleep: <path d="M28 45Q33 49 38 45M52 45Q57 49 62 45M41 55h8" />,
}

type Props = { mood: EnvelopeMood; hero?: boolean; color?: string; className?: string }

export function Envelope({ mood, hero, color, className }: Props) {
  const body = color ?? (hero ? 'var(--color-pink)' : 'var(--color-yellow)')
  return (
    <svg viewBox="0 0 90 74" className={className} aria-hidden>
      <path d="M8 17Q45 11 83 16Q87 42 82 68Q45 73 7 69Q3 42 8 17Z" fill={body} />
      <g stroke="var(--color-ink)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M9 18Q30 32 45 34Q61 31 82 17" opacity="0.45" />
        {faces[mood]}
      </g>
      {hero && (
        <g fill="var(--color-ink)">
          <path d="M45 0L76 10L45 21L14 10Z" />
          <path d="M70 11v13" stroke="var(--color-ink)" strokeWidth="2.5" />
          <circle cx="70" cy="26" r="3.5" />
        </g>
      )}
    </svg>
  )
}
