import { copy } from '../data/copy'
import type { Fate } from '../sim/inboxAgent'
import { DropGrid } from './DropGrid'
import { Envelope, type EnvelopeMood } from './Envelope'

const text = copy.luck

const looks: Record<Fate, { mood: EnvelopeMood; color: string }> = {
  kept: { mood: 'noticed', color: 'var(--color-sky)' },
  archived: { mood: 'asleep', color: 'var(--color-yellow)' },
  deleted: { mood: 'scared', color: 'var(--color-pink)' },
}
const fates = Object.keys(looks) as Fate[]

const drawFate = (fate: Fate) => <Envelope hero {...looks[fate]} className="size-full" />

type Props = { results: Fate[]; shown: number; batch: number | string }

export function FateGrid({ results, shown, batch }: Props) {
  const runs = results.slice(0, shown)
  return (
    <>
      <div role="img" aria-label={text.gridLabel}>
        <DropGrid items={results} shown={shown} id={batch} draw={drawFate} className="mt-4 gap-1 sm:gap-x-3 sm:gap-y-2" />
      </div>

      <ul className="mt-5 grid gap-2 sm:grid-cols-3">
        {fates.map((fate) => (
          <li key={fate} className="flex items-center gap-3">
            <Envelope hero {...looks[fate]} className="h-10 w-12 shrink-0" />
            <span className="w-9 text-right text-3xl font-extrabold tabular-nums">{runs.filter((r) => r === fate).length}</span>
            <span className="text-base leading-snug">{text.outcomes[fate]}</span>
          </li>
        ))}
      </ul>
    </>
  )
}
