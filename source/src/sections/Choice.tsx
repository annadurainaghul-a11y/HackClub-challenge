import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MessageCircle, RotateCcw } from 'lucide-react'
import { Beat } from '../components/Beat'
import { Bot } from '../components/Bot'
import { Key } from '../components/Key'
import { Prompt } from '../components/Prompt'
import { ToyButton } from '../components/ToyButton'
import { WonkyEdge } from '../components/WonkyEdge'
import { copy } from '../data/copy'
import { nextWordOdds, sayWord, type Odds, type Said } from '../sim/odds'
import { fill, originalPrompt, type Slot, type Swaps } from '../sim/prompt'
import { trialKey } from '../sim/trials'

const text = copy.choice
const spring = { type: 'spring', stiffness: 260, damping: 22 } as const

const FIRST_SWEEP_MS = 1600
const SWEEP_MS = 800
const HISTORY = 14

const percent = (p: number) => (p < 0.01 ? '<1' : String(Math.round(p * 100)))
const paint = (o: Odds) => (o.undoable ? 'var(--color-blue)' : 'var(--color-pink)')

type Turn = { words: Said[]; sweeping: boolean }
const quiet: Turn = { words: [], sweeping: false }

export function Choice() {
  const [swaps, setSwaps] = useState<Swaps>(originalPrompt)
  const [before, setBefore] = useState<Swaps | null>(null)

  const odds = nextWordOdds(swaps)
  const old = before && nextWordOdds(before)
  const favorite = odds[0]

  const key = trialKey(swaps)
  const [{ words, sweeping }, setTurn] = useState(quiet)
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [first, setFirst] = useState(true)
  const sweepMs = first ? FIRST_SWEEP_MS : SWEEP_MS

  const latest = words.at(-1)
  const landed = sweeping ? undefined : latest
  const speaking = landed ?? favorite

  useEffect(() => {
    if (!sweeping) return
    const timer = setTimeout(() => {
      setTurn((t) => ({ ...t, sweeping: false }))
      setFirst(false)
    }, sweepMs)
    return () => clearTimeout(timer)
  }, [sweeping, sweepMs])

  const sayIt = () => {
    const n = counts[key] ?? 0
    setCounts({ ...counts, [key]: n + 1 })
    setTurn({ words: [...words, sayWord(swaps, n)], sweeping: true })
  }

  const swap = (slot: Slot) => {
    setBefore(swaps)
    setSwaps({ ...swaps, [slot]: !swaps[slot] })
    setTurn(quiet)
  }
  const startOver = () => {
    setBefore(null)
    setSwaps(originalPrompt)
    setTurn(quiet)
    setCounts({})
  }

  const [lead, tail] = text.botSays.split('{token}')
  const sayButton = (
    <ToyButton onClick={sayIt} disabled={sweeping}>
      <MessageCircle className="size-5" strokeWidth={2.5} aria-hidden />
      {text.sayIt}
    </ToyButton>
  )

  return (
    <section className="bg-floor-choice">
      <div className="mx-auto max-w-5xl px-4 pt-12 pb-14 sm:px-6">
        <h2 className="mx-auto mb-5 max-w-[34rem] text-4xl font-extrabold">{text.title}</h2>
        <Beat lines={text.before} />

        <div className="mt-10">
          <Prompt swaps={swaps} onSwap={swap} />
          <div className="mt-3">
            <ToyButton onClick={startOver} quiet>
              <RotateCcw className="size-4" strokeWidth={3} aria-hidden />
              {text.reset}
            </ToyButton>
          </div>
        </div>

        <div className="mt-4 rounded-board bg-board p-4 sm:p-7">
          <div className="flex items-center gap-4">
            <Bot mood={sweeping ? 'busy' : landed ? 'proud' : 'happy'} className="w-16 shrink-0 overflow-visible sm:w-20" />
            <p className="text-2xl leading-snug font-bold sm:text-3xl" aria-live="polite">
              {lead}
              <motion.span
                key={sweeping ? 'sweeping' : `${speaking.token} ${words.length}`}
                initial={{ scale: 1.5, rotate: -6 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={spring}
                className={`inline-block ${sweeping ? 'text-ink-soft' : speaking.undoable ? 'text-blue' : 'text-pink'}`}
              >
                {sweeping ? '…' : speaking.token}
              </motion.span>
              {tail}
            </p>
            <div className="ml-auto hidden shrink-0 sm:block">{sayButton}</div>
          </div>
          <div className="mt-3 sm:hidden">{sayButton}</div>

          <Strip odds={odds} latest={latest} landed={landed} sweepMs={sweepMs} turn={`${key} ${words.length}`} />
          <p className="mt-2 min-h-[3.25rem] text-lg leading-snug sm:min-h-7" aria-live="polite">
            {landed ? (
              <strong>
                {fill(landed.token === favorite.token ? text.saidLikely : landed.undoable ? text.saidUnlikely : text.saidDanger, {
                  token: landed.token,
                  p: percent(landed.p),
                })}
              </strong>
            ) : (
              <span className="text-ink-soft">{text.stripNote}</span>
            )}
          </p>

          <ol className="relative mt-6 h-[17.5rem]" aria-label={text.chartLabel}>
            <AnimatePresence initial={false}>
              {odds.slice(0, 5).map((o, rank) => (
                <Bar key={o.token} odds={o} rank={rank} winning={landed ? landed.token === o.token : rank === 0} was={old?.find((x) => x.token === o.token)?.p} />
              ))}
            </AnimatePresence>
          </ol>

          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-base">
            <Key className="bg-blue">{text.legendSafe}</Key>
            <Key className="bg-pink">{text.legendDanger}</Key>
            {old && <Key className="w-0 border-l-[3px] border-dashed border-ink">{text.wasHere}</Key>}
          </div>

          <div className="mt-4 flex min-h-9 flex-wrap items-center gap-1.5">
            {words.length > 0 && <span className="mr-1 text-base font-bold">{text.history}</span>}
            {(sweeping ? words.slice(0, -1) : words).slice(-HISTORY).map((w, i, shown) => (
              <span
                key={words.length - (sweeping ? 1 : 0) - shown.length + i}
                className={`drop-in rounded-[9px_7px_10px_6px] px-2.5 py-0.5 text-base font-semibold ${w.undoable ? 'bg-blue-soft' : 'bg-pink text-white'}`}
              >
                {w.token}
              </span>
            ))}
          </div>
          <p className="mt-3 text-base text-ink-soft">{text.numbersNote}</p>
        </div>

        <div className="pt-12">
          <Beat lines={text.after} />
        </div>
      </div>
      <WonkyEdge className="text-floor-snowball" />
    </section>
  )
}

type StripProps = { odds: Odds[]; latest?: Said; landed?: Said; sweepMs: number; turn: string }

function Strip({ odds, latest, landed, sweepMs, turn }: StripProps) {
  const starts = odds.map((_, i) => odds.slice(0, i).reduce((sum, o) => sum + o.p, 0))
  return (
    <div className="relative mt-4 pt-6" aria-hidden>
      <div className="relative h-11 overflow-hidden rounded-chip bg-line/60">
        {odds.map((o, i) => (
          <span
            key={o.token}
            className="absolute inset-y-0 transition-[left,width,opacity] duration-300"
            style={{ left: `${starts[i] * 100}%`, width: `${o.p * 100}%`, opacity: landed && landed.token !== o.token ? 0.35 : 1 }}
          >
            <span className="absolute inset-y-0 right-px left-0 grid place-items-center overflow-hidden text-base font-bold text-white sm:text-lg" style={{ background: paint(o) }}>
              {o.p > 0.24 && o.token}
            </span>
          </span>
        ))}
      </div>
      {latest && (
        <motion.div
          key={turn}
          className="absolute inset-y-0 w-0"
          initial={{ left: '0%' }}
          animate={{ left: ['0%', '100%', '0%', `${latest.at * 100}%`] }}
          transition={{ duration: (sweepMs - 100) / 1000, times: [0, 0.3, 0.6, 1], ease: ['easeInOut', 'easeInOut', 'easeOut'] }}
        >
          <svg viewBox="0 0 28 24" className="absolute top-0 -left-3.5 w-7">
            <path d="M2 2Q14 -1 26 2Q22 14 14 23Q6 14 2 2Z" fill="var(--color-ink)" />
          </svg>
          <span className="absolute top-5 bottom-0 -left-[1.5px] w-[3px] bg-ink" />
        </motion.div>
      )}
    </div>
  )
}

function Bar({ odds, rank, winning, was }: { odds: Odds; rank: number; winning: boolean; was?: number }) {
  const width = `${odds.p * 100}%`
  const color = paint(odds)
  return (
    <motion.li
      className="absolute inset-x-0 top-0 flex h-12 items-center gap-3"
      initial={{ y: 5 * 56, opacity: 0 }}
      animate={{ y: rank * 56, opacity: 1 }}
      exit={{ y: 5 * 56, opacity: 0 }}
      transition={spring}
    >
      <span className={`w-16 shrink-0 text-right text-lg sm:w-20 sm:text-xl ${winning ? 'font-extrabold' : 'font-medium'}`}>{odds.token}</span>
      <Face color={color} winning={winning} />
      <span className="relative mr-14 h-9 flex-1">
        <motion.span
          className="absolute inset-y-0 left-0 rounded-r-[10px]"
          style={{ background: color }}
          initial={false}
          animate={{ width }}
          transition={spring}
        />
        {was !== undefined && Math.abs(was - odds.p) > 0.01 && (
          <span className="absolute -inset-y-1 border-l-[3px] border-dashed border-ink" style={{ left: `${was * 100}%` }} aria-hidden />
        )}
        <motion.span className="absolute inset-y-0 flex items-center pl-2" initial={false} animate={{ left: width }} transition={spring}>
          <span className={`text-lg tabular-nums ${winning ? 'font-extrabold' : 'font-medium'}`}>{percent(odds.p)}%</span>
        </motion.span>
      </span>
    </motion.li>
  )
}

function Face({ color, winning }: { color: string; winning: boolean }) {
  return (
    <svg viewBox="0 0 40 36" className="-mr-2 h-9 w-10 shrink-0" aria-hidden>
      <path d="M4 3Q20 0 37 2Q40 18 38 34Q20 37 3 34Q0 18 4 3Z" fill={color} />
      <g stroke="white" strokeWidth="3" strokeLinecap="round" fill="none">
        {winning ? (
          <>
            <circle cx="13" cy="14" r="1.5" fill="white" />
            <circle cx="27" cy="14" r="1.5" fill="white" />
            <path d="M12 21Q20 32 28 21Z" fill="white" />
          </>
        ) : (
          <path d="M10 15h6M24 15h6M16 25h8" />
        )}
      </g>
    </svg>
  )
}
