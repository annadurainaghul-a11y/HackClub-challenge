import { useRef, useState, type PointerEvent } from 'react'
import { motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import { Beat } from '../components/Beat'
import { Bot } from '../components/Bot'
import { Envelope } from '../components/Envelope'
import { ToyButton } from '../components/ToyButton'
import { useStepper } from '../components/useStepper'
import { WonkyEdge } from '../components/WonkyEdge'
import { copy } from '../data/copy'
import { fill } from '../sim/prompt'

const text = copy.snowball
const bot = copy.botName

export function Snowball() {
  return (
    <section className="bg-floor-snowball">
      <div className="mx-auto max-w-5xl px-4 pt-12 pb-14 sm:px-6">
        <h2 className="mx-auto mb-5 max-w-[34rem] text-4xl font-extrabold">{text.title}</h2>
        <Beat lines={text.before} />
        <Trace />
        <div className="py-12">
          <Beat lines={text.between} />
        </div>
        <Hill />
        <div className="pt-12">
          <Beat lines={text.after} />
        </div>
      </div>
      <WonkyEdge className="text-floor-luck" />
    </section>
  )
}

const ROLL_MS = 420
const LAST = text.steps.length - 1
const SMASH = LAST + 2
const ROWS = text.steps.length + 1
const rowCenter = (row: number) => `${((row + 0.5) / ROWS) * 100}%`

function Trace() {
  const [slip, setSlip] = useState<number | null>(null)
  const { step: reached, run, start, reset } = useStepper(SMASH, ROLL_MS)

  const trip = (i: number) => {
    setSlip(i)
    start(i)
  }
  const startOver = () => {
    setSlip(null)
    reset()
  }

  const smashed = slip !== null && reached === SMASH
  const settled = slip === null || smashed
  const size = slip === null ? 0 : 0.38 + (Math.min(reached, LAST) - slip) * 0.145

  return (
    <motion.div
      className="mx-auto mt-10 max-w-3xl rounded-board bg-board p-4 sm:p-6"
      animate={smashed ? { x: [0, -9, 8, -6, 4, 0], rotate: [0, -0.6, 0.6, -0.3, 0] } : { x: 0, rotate: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex min-h-11 items-center justify-between gap-3">
        <p className="text-lg leading-snug font-bold sm:text-xl">{fill(text.traceHint, { bot })}</p>
        <ToyButton onClick={startOver} quiet>
          <RotateCcw className="size-4" strokeWidth={3} aria-hidden />
          {text.reset}
        </ToyButton>
      </div>

      <div className="mt-3 flex gap-3 sm:gap-4">
        <div className="relative w-16 shrink-0 rounded-chip bg-sky/50 sm:w-24" aria-hidden>
          <div className="absolute inset-x-0 -translate-y-1/2 px-1.5 sm:px-3" style={{ top: rowCenter(LAST + 1) }}>
            {smashed ? <Wreck /> : <Envelope hero mood={slip === null ? 'noticed' : 'scared'} className="w-full" />}
          </div>
          {smashed && <Burst key={`burst-${run}`} power={size} />}
          {slip !== null && !smashed && (
            <motion.div
              key={run}
              className="absolute left-1/2 w-full"
              initial={{ top: rowCenter(slip), scale: 0, x: '-50%', y: '-50%' }}
              animate={{ top: rowCenter(reached), scale: size, rotate: (reached - slip) * 360 }}
              transition={{ duration: ROLL_MS / 1000, ease: 'linear', scale: { type: 'spring', stiffness: 300, damping: 16 } }}
            >
              <Ball />
            </motion.div>
          )}
        </div>

        <ol className="grid flex-1 auto-rows-fr gap-2">
          {text.steps.map((step, i) => {
            const hit = slip !== null && i >= slip && i <= reached
            const line = hit ? text.steps[slip].slip[i - slip] : step.ok
            return (
              <li key={step.name}>
                <motion.button
                  type="button"
                  onClick={() => trip(i)}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  className={`flex size-full min-h-[4.6rem] flex-col justify-center rounded-chip border-2 px-3 py-2 text-left transition-colors sm:px-4 ${
                    !hit ? 'border-transparent bg-blue-soft hover:border-blue' : i === slip ? 'border-pink bg-pink-soft' : 'border-transparent bg-pink-soft'
                  }`}
                >
                  <span className="flex w-full items-center gap-2 text-sm text-ink-soft">
                    {i + 1}. {step.name}
                    {hit && i === slip && <span className="rounded-md bg-pink px-1.5 font-bold text-white">{text.slipTag}</span>}
                  </span>
                  <motion.span
                    key={line}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-base leading-snug font-semibold sm:text-lg"
                  >
                    {line}
                  </motion.span>
                </motion.button>
              </li>
            )
          })}
          <li className="flex items-center px-3 text-xl leading-snug font-bold sm:px-4 sm:text-2xl" aria-live="polite">
            {settled && (slip === null ? text.traceOk : fill(text.traceSlipped, { slip: slip + 1 }))}
          </li>
        </ol>
      </div>
    </motion.div>
  )
}

function Burst({ power }: { power: number }) {
  return (
    <div className="absolute left-1/2" style={{ top: rowCenter(LAST + 1) }}>
      {Array.from({ length: 18 }, (_, i) => {
        const angle = (i / 18) * Math.PI * 2 + (i % 3) * 0.2
        const reach = (70 + (i % 5) * 28) * (0.5 + power)
        const size = (9 + (i % 4) * 6) * (0.5 + power)
        return (
          <motion.span
            key={i}
            className="absolute rounded-chip"
            style={{ width: size, height: size, left: -size / 2, top: -size / 2, background: i % 3 ? 'var(--color-sky)' : 'var(--color-blue-soft)' }}
            initial={{ x: 0, y: 0, scale: 1.4, opacity: 1 }}
            animate={{
              x: Math.cos(angle) * reach,
              y: [0, Math.sin(angle) * reach - 24, Math.sin(angle) * reach + 50],
              rotate: 200,
              scale: [1.4, 1, 0.3],
              opacity: [1, 1, 0],
            }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        )
      })}
    </div>
  )
}

function Wreck() {
  return (
    <motion.svg
      viewBox="0 0 90 74"
      className="block w-full overflow-visible"
      style={{ originY: 1 }}
      initial={{ scaleY: 0.2, scaleX: 1.5 }}
      animate={{ scaleY: 1, scaleX: 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 11 }}
    >
      <path d="M52 34L80 24L84 50L60 58Z" fill="var(--color-pink)" />
      <path d="M-2 72Q2 50 20 50Q28 34 46 42Q62 36 70 52Q90 50 92 72Z" fill="white" />
      <path d="M12 64Q18 56 28 58M56 62Q64 54 74 60" stroke="var(--color-sky)" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <g transform="rotate(-24 30 36)" fill="var(--color-ink)">
        <path d="M30 24L58 33L30 43L2 33Z" />
        <path d="M53 34v13" stroke="var(--color-ink)" strokeWidth="2.5" />
        <circle cx="53" cy="49" r="3.5" />
      </g>
    </motion.svg>
  )
}

function Ball() {
  return (
    <svg viewBox="0 0 100 100" className="block w-full">
      <path d="M50 3Q80 4 93 28Q104 58 84 82Q58 104 28 91Q1 76 4 44Q12 8 50 3Z" fill="white" />
      <path d="M20 66Q28 82 46 87M76 20Q86 30 87 44" stroke="var(--color-sky)" strokeWidth="5" strokeLinecap="round" fill="none" />
      <circle cx="37" cy="43" r="6" fill="var(--color-ink)" />
      <circle cx="65" cy="43" r="6" fill="var(--color-ink)" />
      <path d="M34 58Q51 80 68 58Z" fill="var(--color-ink)" />
    </svg>
  )
}

const MAX_STEPS = 50
const MIN_ACCURACY = 50
const START = { accuracy: 95, steps: 5 }

const xOf = (n: number) => ((n - 1) / (MAX_STEPS - 1)) * 100
const percent = (p: number) => (p > 0 && p < 0.01 ? '<1' : String(Math.round(p * 100)))

function Hill() {
  const [accuracy, setAccuracy] = useState(START.accuracy)
  const [steps, setSteps] = useState(START.steps)
  const plot = useRef<HTMLDivElement>(null)

  const p = accuracy / 100
  const success = p ** steps

  const curve = Array.from({ length: MAX_STEPS }, (_, i) => `${xOf(i + 1)} ${100 - p ** (i + 1) * 100}`)
  const line = `M${curve.join('L')}`
  const lean = (Math.atan(-Math.log(p) * success * 20) * 180) / Math.PI

  const dragTo = (e: PointerEvent) => {
    if (e.type === 'pointermove' && !e.currentTarget.hasPointerCapture(e.pointerId)) return
    if (e.type === 'pointerdown') e.currentTarget.setPointerCapture(e.pointerId)
    const box = plot.current!.getBoundingClientRect()
    const along = (e.clientX - box.left) / box.width
    setSteps(Math.round(1 + Math.min(1, Math.max(0, along)) * (MAX_STEPS - 1)))
  }

  return (
    <div className="mx-auto max-w-4xl rounded-board bg-board p-4 sm:p-7">
      <p className="flex flex-wrap items-baseline gap-x-3">
        <span className="text-6xl font-extrabold tabular-nums sm:text-7xl">{percent(success)}%</span>
        <span className="text-xl leading-snug font-bold sm:text-2xl">{fill(steps === 1 ? text.readoutOne : text.readout, { bot, n: steps })}</span>
      </p>

      <div className="mt-2 grid gap-x-8 sm:grid-cols-2">
        <Slider label={text.accuracyLabel} shown={`${accuracy}%`} value={accuracy} min={MIN_ACCURACY} max={100} onChange={setAccuracy} />
        <Slider label={text.stepsLabel} shown={String(steps)} value={steps} min={1} max={MAX_STEPS} onChange={setSteps} />
      </div>

      <div
        className="cursor-grab touch-pan-y pt-20 pr-8 pl-11 select-none active:cursor-grabbing"
        onPointerDown={dragTo}
        onPointerMove={dragTo}
        role="img"
        aria-label={text.chartLabel}
      >
        <div ref={plot} className="relative h-52 sm:h-60">
          <p className="absolute right-0 bottom-full pb-1 text-sm text-ink-soft">{text.yAxis}</p>
          {[100, 50, 0].map((y) => (
            <div key={y} className="absolute inset-x-0 border-t-2 border-line" style={{ top: `${100 - y}%` }}>
              <span className="absolute right-full -translate-y-1/2 pr-2 text-sm text-ink-soft tabular-nums">{y}%</span>
            </div>
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
            <path d={`${line}L100 100L0 100Z`} fill="var(--color-sky)" opacity="0.4" />
            <path d={line} fill="none" stroke="var(--color-blue)" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="absolute w-0" style={{ left: `${xOf(steps)}%`, top: `${100 - success * 100}%` }}>
            <div className="absolute bottom-0 -left-8 w-16 origin-bottom" style={{ rotate: `${lean}deg` }}>
              <Bot mood="happy" className="w-16 overflow-visible" />
            </div>
            <span className="absolute -top-2 -left-2 size-4 rounded-full border-[3px] border-white bg-ink" />
          </div>
        </div>
        <div className="relative mt-2 h-5 text-sm text-ink-soft tabular-nums">
          {[1, 10, 20, 30, 40, 50].map((n) => (
            <span key={n} className="absolute -translate-x-1/2" style={{ left: `${xOf(n)}%` }}>
              {n}
            </span>
          ))}
        </div>
      </div>
      <p className="text-center text-sm text-ink-soft">{text.xAxis}</p>

      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-base leading-snug font-semibold">{fill(text.dragHint, { bot })}</p>
        <ToyButton
          onClick={() => {
            setAccuracy(START.accuracy)
            setSteps(START.steps)
          }}
          quiet
        >
          <RotateCcw className="size-4" strokeWidth={3} aria-hidden />
          {text.reset}
        </ToyButton>
      </div>
      <p className="mt-1 text-base text-ink-soft">{fill(text.mathNote, { p: accuracy, n: steps })}</p>
    </div>
  )
}

type SliderProps = { label: string; shown: string; value: number; min: number; max: number; onChange: (v: number) => void }

function Slider({ label, shown, value, min, max, onChange }: SliderProps) {
  return (
    <label className="mt-3 block">
      <span className="flex justify-between gap-3 text-base font-semibold">
        {label}
        <span className="font-extrabold tabular-nums">{shown}</span>
      </span>
      <input
        type="range"
        className="toy-range"
        min={min}
        max={max}
        value={value}
        aria-valuetext={shown}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  )
}
