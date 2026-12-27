export type BotMood = 'happy' | 'busy' | 'proud'

export function Bot({ mood, hat, className }: { mood: BotMood; hat?: boolean; className?: string }) {
  return (
    <svg
      key={mood === 'proud' ? 'proud' : 'sway'}
      viewBox="0 0 100 112"
      className={`${mood === 'proud' ? 'bot-proud' : 'bot-sway'} ${className ?? ''}`}
      aria-hidden
    >
      <g stroke="var(--color-ink)" strokeWidth="5" strokeLinecap="round" fill="none">
        <path d="M36 94v13M64 94v13" />
        <path d="M51 20Q49 12 53 7" />
        {mood === 'proud' ? <path d="M12 58Q2 46 6 34M89 58Q99 46 94 34" /> : <path d="M12 60Q3 66 5 76M89 60Q98 66 95 76" />}
      </g>
      {!hat && <circle cx="54" cy="6" r="6" fill="var(--color-pink)" />}
      <path d="M17 24Q50 15 85 22Q92 58 87 92Q50 101 14 95Q8 56 17 24Z" fill="var(--color-blue)" />
      {hat && (
        <g>
          <path d="M31 22Q50 16 70 20L52 -20Z" fill="var(--color-yellow)" />
          <path d="M39 6L61 12M45 -7L56 -3" stroke="var(--color-pink)" strokeWidth="5" strokeLinecap="round" />
          <circle cx="52" cy="-21" r="6" fill="var(--color-pink)" />
        </g>
      )}
      {mood === 'proud' ? (
        <path d="M26 53Q34 41 42 53M58 53Q66 41 74 53" stroke="white" strokeWidth="5" strokeLinecap="round" fill="none" />
      ) : (
        <g className="bot-blink">
          <circle cx="35" cy="48" r="10" fill="white" />
          <circle cx="66" cy="48" r="10" fill="white" />
          <circle cx={mood === 'busy' ? 38 : 36} cy={mood === 'busy' ? 52 : 47} r="4.5" fill="var(--color-ink)" />
          <circle cx={mood === 'busy' ? 69 : 67} cy={mood === 'busy' ? 52 : 47} r="4.5" fill="var(--color-ink)" />
        </g>
      )}
      <circle cx="23" cy="66" r="5" fill="var(--color-pink)" />
      <circle cx="78" cy="66" r="5" fill="var(--color-pink)" />
      {mood === 'busy' ? (
        <path d="M43 73Q50 79 58 73" stroke="white" strokeWidth="4.5" strokeLinecap="round" fill="none" />
      ) : (
        <path d="M37 68Q51 72 64 68Q62 84 50 84Q39 84 37 68Z" fill="white" />
      )}
    </svg>
  )
}
