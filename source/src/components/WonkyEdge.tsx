export function WonkyEdge({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className={`block h-10 w-full ${className}`} aria-hidden>
      <path d="M0 34Q90 8 210 26T430 30Q560 52 690 24T930 32Q1060 50 1200 18V61H0Z" fill="currentColor" />
    </svg>
  )
}
