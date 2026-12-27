import { copy } from '../data/copy'
import { fill } from '../sim/prompt'

export function Beat({ lines }: { lines: readonly string[] }) {
  if (lines.length === 0) return null
  return (
    <div className="mx-auto max-w-[34rem] space-y-5 text-xl leading-relaxed">
      {lines.map((line) => (
        <p key={line}>{fill(line, { bot: copy.botName })}</p>
      ))}
    </div>
  )
}
