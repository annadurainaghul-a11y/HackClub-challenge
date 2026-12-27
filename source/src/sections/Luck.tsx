import { useMemo, useState } from 'react'
import { Dices, Play, RotateCcw } from 'lucide-react'
import { Beat } from '../components/Beat'
import { Bot } from '../components/Bot'
import { FateGrid } from '../components/FateGrid'
import { Prompt } from '../components/Prompt'
import { ToyButton } from '../components/ToyButton'
import { useReveal } from '../components/useReveal'
import { WonkyEdge } from '../components/WonkyEdge'
import { copy } from '../data/copy'
import { TRIALS, trialData } from '../data/trials'
import type { Fate } from '../sim/inboxAgent'
import { fill, originalPrompt, type Slot, type Swaps } from '../sim/prompt'
import { runBatch, trialKey } from '../sim/trials'

const text = copy.luck

const DROP_MS = 32

const countKept = (runs: Fate[]) => runs.filter((r) => r === 'kept').length

const fresh = { batch: 0, target: 0, scores: [] as number[] }

export function Luck() {
  const [swaps, setSwaps] = useState<Swaps>(originalPrompt)
  const [round, setRound] = useState(0)
  const [{ batch, target, scores }, set] = useState(fresh)

  const key = trialKey(swaps)
  const measured = Boolean(trialData[key].measured)
  const results = useMemo(() => runBatch(key, batch), [key, batch])
  const shown = useReveal(target, DROP_MS, `${key} ${batch} ${round}`)
  const runs = results.slice(0, shown)
  const running = shown < target
  const full = shown === TRIALS

  const roll = (howMany: number) =>
    set((s) =>
      s.target < TRIALS || running
        ? { ...s, target: Math.min(TRIALS, s.target + howMany) }
        : { batch: s.batch + 1, target: howMany, scores: [...s.scores, countKept(results)].slice(-6) },
    )
  const swap = (slot: Slot) => {
    setSwaps((s) => ({ ...s, [slot]: !s[slot] }))
    set(fresh)
    setRound((r) => r + 1)
  }
  const startOver = () => {
    setSwaps(originalPrompt)
    set(fresh)
    setRound((r) => r + 1)
  }

  const kept = countKept(runs)
  const says = running
    ? text.running
    : full
      ? fill(text.verdicts.find((v) => kept >= v.atLeast)!.says, { kept })
      : shown > 0
        ? text.once[runs[shown - 1]]
        : text.idle

  return (
    <section className="bg-floor-luck">
      <div className="mx-auto max-w-5xl px-4 pt-12 pb-14 sm:px-6">
        <h2 className="mx-auto mb-5 max-w-[34rem] text-4xl font-extrabold">{text.title}</h2>
        <Beat lines={text.before} />

        <div className="mt-10">
          <Prompt swaps={swaps} onSwap={swap} />
          <div className="mt-3 flex flex-wrap gap-1">
            <ToyButton onClick={() => roll(TRIALS)}>
              <Dices className="size-5" aria-hidden />
              {text.runAll}
            </ToyButton>
            <ToyButton onClick={() => roll(1)} quiet>
              <Play className="size-4 fill-current" aria-hidden />
              {text.runOnce}
            </ToyButton>
            <ToyButton onClick={startOver} quiet>
              <RotateCcw className="size-4" strokeWidth={3} aria-hidden />
              {text.reset}
            </ToyButton>
          </div>
        </div>

        <div className="mt-4 rounded-board bg-board p-4 sm:p-6">
          <div className="flex min-h-20 items-center gap-4">
            <Bot mood={running ? 'busy' : shown > 0 ? 'proud' : 'happy'} className="w-16 shrink-0 overflow-visible" />
            <p className="text-xl leading-snug font-bold sm:text-2xl" aria-live="polite">
              {says}
            </p>
          </div>

          <FateGrid results={results} shown={shown} batch={`${round} ${batch}`} />

          <p className="mt-3 min-h-6 text-base font-semibold">
            {!measured && scores.length > 0 && fill(text.history, { scores: scores.join(', ') })}
          </p>
          <p className="text-base text-ink-soft">{measured ? text.measuredNote : text.inventedNote}</p>
        </div>

        <div className="pt-12">
          <Beat lines={text.after} />
        </div>
      </div>
      <WonkyEdge className="text-floor-gauntlet" />
    </section>
  )
}
