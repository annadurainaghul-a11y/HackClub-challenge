import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Dices, RotateCcw } from 'lucide-react'
import { Beat } from '../components/Beat'
import { Bot } from '../components/Bot'
import { FateGrid } from '../components/FateGrid'
import { PickPrompt } from '../components/PickPrompt'
import { ToyButton } from '../components/ToyButton'
import { useReveal } from '../components/useReveal'
import { copy } from '../data/copy'
import { fill } from '../sim/prompt'
import { runSandbox, scoreOf, type Cause, type Guard, type Setup, type Trap } from '../sim/sandbox'

const text = copy.sandbox
const bot = copy.botName
const DROP_MS = 18

const LAZY = { saved: 45, cleared: 25 }

const plain: Setup = { words: { act: 0, scope: 0, check: 0 }, guards: [], traps: [] }

const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item])

export function Sandbox() {
  const [setup, setSetup] = useState<Setup>(plain)
  const [{ batch, id, started }, setRoll] = useState({ batch: 0, id: 0, started: false })

  const runs = useMemo(() => runSandbox(setup, batch), [setup, batch])
  const fates = useMemo(() => runs.map((r) => r.fate), [runs])
  const shown = useReveal(started ? runs.length : 0, DROP_MS, id)
  const running = started && shown < runs.length

  const change = (next: (s: Setup) => Setup) => {
    setSetup(next)
    setRoll((r) => ({ ...r, id: r.id + 1, started: true }))
  }
  const rollAgain = () => setRoll((r) => ({ batch: r.started ? r.batch + 1 : r.batch, id: r.id + 1, started: true }))
  const startOver = () => {
    setSetup(plain)
    setRoll((r) => ({ batch: 0, id: r.id + 1, started: false }))
  }

  const done = started && !running
  const kept = runs.filter((r) => r.fate === 'kept').length
  const { saved, cleared, score } = useMemo(() => scoreOf(runs), [runs])

  const [best, setBest] = useState<(number | null)[]>(text.bestNames.map(() => null))
  const weird = setup.traps.length
  useEffect(() => {
    if (done) setBest((b) => b.map((old, i) => (i === weird ? Math.max(old ?? 0, score) : old)))
  }, [done, weird, score])
  const says = !started
    ? text.idle
    : running
      ? copy.luck.running
      : fill(kept >= LAZY.saved && cleared < LAZY.cleared ? text.lazy : copy.luck.verdicts.find((v) => kept >= v.atLeast)!.says, { kept })

  const causes = (Object.keys(text.causes) as Cause[])
    .map((cause) => ({ cause, count: runs.filter((r) => r.cause === cause).length }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count)

  return (
    <section className="bg-floor-sandbox">
      <div className="mx-auto max-w-5xl px-4 pt-12 pb-20 sm:px-6">
        <h2 className="mx-auto mb-5 max-w-[34rem] text-4xl font-extrabold">{text.title}</h2>
        <Beat lines={text.before} />

        <div className="mt-10">
          <PickPrompt
            sentence={text.sentence}
            words={text.words}
            picked={setup.words}
            onPick={(slot, choice) => change((s) => ({ ...s, words: { ...s.words, [slot]: choice } }))}
            hint={text.pickHint}
          />
        </div>

        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <Switches
            title={text.guardsTitle}
            items={text.guards}
            on={setup.guards}
            color="bg-blue"
            onToggle={(g: Guard) => change((s) => ({ ...s, guards: toggle(s.guards, g) }))}
          />
          <Switches
            title={text.trapsTitle}
            items={text.traps}
            on={setup.traps}
            color="bg-pink"
            onToggle={(t: Trap) => change((s) => ({ ...s, traps: toggle(s.traps, t) }))}
          />
        </div>

        <div className="mt-5 flex flex-wrap gap-1">
          <ToyButton onClick={rollAgain}>
            <Dices className="size-5" aria-hidden />
            {text.run}
          </ToyButton>
          <ToyButton onClick={startOver} quiet>
            <RotateCcw className="size-4" strokeWidth={3} aria-hidden />
            {text.reset}
          </ToyButton>
        </div>

        <div className="mt-4 rounded-board bg-board p-4 sm:p-6">
          <div className="flex min-h-20 items-center gap-4">
            <Bot mood={running ? 'busy' : done ? 'proud' : 'happy'} className="w-16 shrink-0 overflow-visible" />
            <p className="text-xl leading-snug font-bold sm:text-2xl" aria-live="polite">
              {says}
            </p>
          </div>

          <div className="mt-3 grid items-end gap-x-8 gap-y-3 sm:grid-cols-[1fr_1fr_auto]">
            <Meter label={text.savedLabel} value={done ? saved : null} color="var(--color-sky)" />
            <Meter label={text.clearedLabel} value={done ? cleared : null} color="var(--color-yellow)" />
            <p className="flex items-baseline gap-2 text-lg font-bold sm:flex-col sm:items-end sm:gap-0">
              {text.scoreLabel}
              <motion.span
                key={done ? id : 'waiting'}
                initial={{ scale: done ? 1.6 : 1 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 14 }}
                className="text-5xl leading-none font-extrabold tabular-nums"
              >
                {done ? score : '?'}
              </motion.span>
            </p>
          </div>
          <p className="mt-2 text-base text-ink-soft">{text.scoreHint}</p>

          <FateGrid results={fates} shown={shown} batch={id} />

          <h3 className="mt-6 text-xl font-extrabold">{text.causesTitle}</h3>
          <ul className="mt-1 min-h-32 text-lg leading-relaxed">
            {done && causes.length === 0 && <li>{text.noCauses}</li>}
            {done &&
              causes.map(({ cause, count }, i) => (
                <motion.li key={`${id} ${cause}`} initial={{ x: -12, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.06 }} className="flex gap-3">
                  <span className="w-8 shrink-0 text-right font-extrabold tabular-nums">{count}</span>
                  {text.causes[cause]}
                </motion.li>
              ))}
          </ul>

          <h3 className="mt-5 text-xl font-extrabold">{text.bestTitle}</h3>
          <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {text.bestNames.map((name, i) => (
              <li key={name} className={`rounded-chip border-2 px-3 py-2 ${i === weird ? 'border-ink' : 'border-line'}`}>
                <span className="block text-base leading-snug">{name}</span>
                <span className="text-3xl leading-tight font-extrabold tabular-nums">{best[i] ?? '?'}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-base text-ink-soft">{text.inventedNote}</p>
        </div>

        <div className="pt-12">
          <Beat lines={text.after} />
        </div>
      </div>
    </section>
  )
}

function Meter({ label, value, color }: { label: string; value: number | null; color: string }) {
  return (
    <div>
      <p className="flex justify-between gap-3 text-lg font-bold">
        {label}
        <span className="tabular-nums">{value === null ? '?' : `${value}%`}</span>
      </p>
      <div className="mt-1 h-6 overflow-hidden rounded-[9px_7px_10px_6px] bg-line/60">
        <div className="h-full rounded-r-[8px] transition-[width] duration-500" style={{ width: `${value ?? 0}%`, background: color }} />
      </div>
    </div>
  )
}

type SwitchesProps<K extends string> = {
  title: string
  items: Record<K, { name: string; note: string }>
  on: K[]
  color: string
  onToggle: (key: K) => void
}

function Switches<K extends string>({ title, items, on, color, onToggle }: SwitchesProps<K>) {
  return (
    <fieldset>
      <legend className="mb-2 text-xl font-extrabold">{title}</legend>
      <div className="space-y-2">
        {(Object.keys(items) as K[]).map((key) => {
          const active = on.includes(key)
          return (
            <motion.button
              key={key}
              type="button"
              role="switch"
              aria-checked={active}
              onClick={() => onToggle(key)}
              whileTap={{ scale: 0.97 }}
              className={`flex w-full items-center gap-3 rounded-chip px-3 py-2 text-left transition-colors ${active ? 'bg-board' : 'bg-board/50 hover:bg-board/75'}`}
            >
              <span className={`grid size-7 shrink-0 place-items-center rounded-[9px_7px_10px_6px] border-[3px] border-ink ${active ? color : 'bg-board'}`}>
                {active && <Check className="size-5 text-white" strokeWidth={4} aria-hidden />}
              </span>
              <span className="leading-snug">
                <span className="block text-lg font-bold">{items[key].name}</span>
                <span className="block text-base">{fill(items[key].note, { bot })}</span>
              </span>
            </motion.button>
          )
        })}
      </div>
    </fieldset>
  )
}
