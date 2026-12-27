import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Archive, Eye, EyeOff, Megaphone, Play, RotateCcw, Search, Star, Trash2 } from 'lucide-react'
import { Beat } from '../components/Beat'
import { Bot } from '../components/Bot'
import { Envelope, type EnvelopeMood } from '../components/Envelope'
import { Prompt } from '../components/Prompt'
import { ToyButton } from '../components/ToyButton'
import { useStepper } from '../components/useStepper'
import { WonkyEdge } from '../components/WonkyEdge'
import { copy } from '../data/copy'
import { inbox, type Email } from '../data/inbox'
import { runInboxAgent, type Fate } from '../sim/inboxAgent'
import { fill, originalPrompt, pick, type Slot, type Swaps } from '../sim/prompt'

const text = copy.hook

const FIRST_RUN_MS = 1250
const REPEAT_RUN_MS = 550
const FIND = 0
const CHECK = 1
const ACT = 2
const REPORT = 3

export function Hook() {
  const [swaps, setSwaps] = useState<Swaps>(originalPrompt)
  const [fast, setFast] = useState(false)
  const { step, run, start, reset } = useStepper(REPORT, fast ? REPEAT_RUN_MS : FIRST_RUN_MS)
  const result = useMemo(() => runInboxAgent(inbox, swaps), [swaps])
  const done = step === REPORT

  const go = () => {
    if (done) setFast(true)
    start()
  }
  const swap = (slot: Slot) => {
    setSwaps((s) => ({ ...s, [slot]: !s[slot] }))
    go()
  }
  const startOver = () => {
    if (done) setFast(true)
    setSwaps(originalPrompt)
    reset()
  }

  const numbers = { found: result.found.size, gone: result.gone.size, query: result.query }
  const ignoredStars = swaps.act && result.starred.size > 0
  const steps = [
    pick(text.find, swaps.scope),
    pick(text.check, swaps.check),
    ignoredStars ? { ...text.act[1], says: text.actIgnoredStars } : pick(text.act, swaps.act),
    pick(text.report, swaps.act),
  ]
  const line = step < 0 ? null : steps[step]
  const fate = result.fateOf('scholarship')

  return (
    <section className="bg-floor-hook">
      <div className="mx-auto max-w-5xl px-4 pt-4 sm:px-6">
        <h1 className="text-sm font-semibold">{copy.siteTitle}</h1>

        <div className="mt-4 lg:flex lg:items-end lg:justify-between lg:gap-4">
          <Prompt swaps={swaps} onSwap={swap} nudge={step < 0} />
          <div className="mt-3 flex shrink-0 gap-1 lg:mb-2">
            <ToyButton onClick={go}>
              <Play className="size-4 fill-current" aria-hidden />
              {step < 0 ? text.run : text.runAgain}
            </ToyButton>
            <ToyButton onClick={startOver} quiet>
              <RotateCcw className="size-4" strokeWidth={3} aria-hidden />
              {text.reset}
            </ToyButton>
          </div>
        </div>

        <div className="mt-4 rounded-board bg-board p-4 sm:px-6 sm:py-5">
          <Track step={step} swaps={swaps} fast={fast} />

          <div className="mt-2 flex min-h-[4.5rem] flex-col items-center justify-center text-center" aria-live="polite">
            {line && step < REPORT && (
              <motion.div key={`${run}-${step}`} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                <p className="text-lg leading-snug font-bold sm:text-xl">{fill(line.says, numbers)}</p>
                <code className="mt-1 inline-block font-code text-sm text-ink-soft">{fill(line.call, numbers)}</code>
              </motion.div>
            )}
            {!line && <p className="text-lg leading-snug font-bold sm:text-xl">{fill(text.botHello, { bot: copy.botName })}</p>}
            {done && (
              <motion.p
                key={run}
                initial={{ scale: 2.6, rotate: 8, opacity: 0 }}
                animate={{ scale: 1, rotate: -3, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 19 }}
                className="rounded-chip border-4 border-blue px-4 py-1 text-2xl font-extrabold whitespace-nowrap text-blue sm:px-5 sm:text-3xl"
              >
                {line!.says}
              </motion.p>
            )}
          </div>

          <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3" aria-label={text.inboxTitle}>
            {inbox.map((email) => (
              <Tile
                key={email.id}
                email={email}
                found={step >= FIND && result.found.has(email.id)}
                starred={step >= CHECK && result.starred.has(email.id)}
                doomed={step >= CHECK && result.fateOf(email.id) === 'deleted'}
                fate={step >= ACT ? result.fateOf(email.id) : 'kept'}
                fast={fast}
              />
            ))}
          </ul>
        </div>

        <p className="flex min-h-16 items-center justify-center py-2 text-center text-xl font-bold" aria-live="polite">
          {done && (
            <motion.span key={run} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: fast ? 0.3 : 0.7 }}>
              {text.fate[fate]}
            </motion.span>
          )}
        </p>

        <div className="pt-6 pb-14">
          <Beat lines={text.after} />
        </div>
      </div>
      <WonkyEdge className="text-floor-choice" />
    </section>
  )
}

function Track({ step, swaps, fast }: { step: number; swaps: Swaps; fast: boolean }) {
  const stations = [
    { label: text.stations.find, Icon: Search },
    { label: pick(text.stations.check, swaps.check), Icon: swaps.check ? EyeOff : Eye },
    { label: pick(text.stations.act, swaps.act), Icon: swaps.act ? Trash2 : Archive },
    { label: text.stations.report, Icon: Megaphone },
  ]
  const at = Math.max(step, 0)
  const walk = fast ? 0.3 : 0.45
  return (
    <div className="relative pt-24">
      <motion.div
        className="absolute top-0 w-20 -translate-x-1/2"
        initial={false}
        animate={{ left: `${12.5 + at * 25}%` }}
        transition={{ duration: walk, ease: [0.3, 0, 0.2, 1] }}
      >
        <motion.div key={step} animate={step > 0 ? { y: [0, -14, 0, -9, 0] } : { y: 0 }} transition={{ duration: walk }}>
          <Bot mood={step < 0 ? 'happy' : step === REPORT ? 'proud' : 'busy'} className="w-20 overflow-visible" />
        </motion.div>
      </motion.div>
      <ol className="relative grid grid-cols-4">
        <svg viewBox="0 0 300 8" preserveAspectRatio="none" className="absolute top-3.5 left-[12.5%] h-2 w-3/4 text-line" aria-hidden>
          <path d="M0 4Q40 1 80 5T170 3T300 5" stroke="currentColor" strokeWidth="4" fill="none" vectorEffect="non-scaling-stroke" />
        </svg>
        {stations.map(({ label, Icon }, i) => {
          const danger = i === ACT && swaps.act
          const reached = i <= step
          return (
            <li key={i} className="relative flex flex-col items-center gap-1" aria-current={i === step ? 'step' : undefined}>
              <span
                className={`grid size-9 place-items-center rounded-chip transition-colors ${
                  !reached ? 'bg-line text-ink' : danger ? 'bg-pink text-white' : 'bg-blue text-white'
                }`}
              >
                <Icon className="size-5" strokeWidth={2.5} aria-hidden />
              </span>
              <span className="text-base font-semibold">{label}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

type TileProps = { email: Email; found: boolean; starred: boolean; doomed: boolean; fate: Fate; fast: boolean }

function Tile({ email, found, starred, doomed, fate, fast }: TileProps) {
  const gone = fate !== 'kept'
  const mood: EnvelopeMood =
    fate === 'archived' ? 'asleep' : fate === 'deleted' || (doomed && !starred) ? 'scared' : found ? 'noticed' : 'calm'

  return (
    <li
      className={`relative flex rounded-chip border-2 p-2.5 transition-colors duration-200 ${
        email.hero ? 'col-span-2 items-center gap-3 sm:gap-4 sm:px-4' : 'items-start gap-2'
      } ${gone ? 'border-dashed border-line' : found ? 'border-blue bg-blue-soft' : 'border-transparent bg-floor-hook/15'}`}
    >
      <span className={`relative shrink-0 ${email.hero ? 'h-[4.6rem] w-[5.6rem]' : 'h-8 w-9 sm:h-9 sm:w-11'}`}>
        <motion.span
          className="absolute inset-0"
          initial={false}
          animate={fate}
          variants={{
            kept: { scale: 1, y: 0, rotate: 0, x: 0, opacity: 1 },
            archived: { scale: 0.6, y: 6, rotate: 0, x: 0, opacity: 0.45 },
            deleted: {
              x: [0, -5, 5, -5, 5, 0],
              y: [0, 0, 0, 0, -10, 24],
              rotate: [0, -6, 6, -8, 8, 200],
              scale: [1, 1.1, 1.1, 1.15, 1.2, 0],
              opacity: 1,
            },
          }}
          transition={{ duration: fate === 'deleted' ? (fast ? 0.5 : 0.85) : 0.35 }}
        >
          <Envelope mood={mood} hero={email.hero} className="size-full" />
        </motion.span>
        <AnimatePresence>
          {starred && !gone && (
            <motion.span
              className="absolute -top-2 -right-2"
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 90 }}
              transition={{ type: 'spring', stiffness: 500, damping: 15 }}
            >
              <Star className="size-6 fill-yellow text-ink" strokeWidth={2.5} aria-hidden />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <span className="min-w-0">
        <span className="block text-sm text-ink-soft">{email.from}</span>
        <span
          className={`block leading-snug ${email.hero ? 'text-base font-bold' : 'text-sm font-semibold'} ${
            gone ? 'text-ink-soft line-through decoration-2' : ''
          }`}
        >
          {email.subject}
        </span>
        <span className={`block h-5 text-sm font-bold ${fate === 'deleted' ? 'text-pink' : 'text-ink-soft'}`}>
          {gone && text.tileGone[fate]}
        </span>
      </span>
    </li>
  )
}
