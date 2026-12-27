import { useEffect, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, FlaskConical, PartyPopper, RotateCcw, Star } from 'lucide-react'
import { Beat } from '../components/Beat'
import { Bot, type BotMood } from '../components/Bot'
import { DropGrid } from '../components/DropGrid'
import { Party } from '../components/Party'
import { PickPrompt } from '../components/PickPrompt'
import { Thing } from '../components/Thing'
import { ToyButton } from '../components/ToyButton'
import { useReveal } from '../components/useReveal'
import { WonkyEdge } from '../components/WonkyEdge'
import { copy } from '../data/copy'
import { levelIds, PASS_MARK, PROOF_MARK, PROOF_RUNS, TESTS, type LevelId } from '../data/gauntlet'
import { runTests, type Edit } from '../sim/gauntlet'
import { fill } from '../sim/prompt'

const text = copy.gauntlet

const TEST_MS = 90
const PROOF_MS = 32
const VICTORY_MS = 1100

type WordChoice = { word: string; fails?: string }
type LevelText = { name: string; job: string; sentence: string; words: Record<string, readonly WordChoice[]> }

type Stage = 'idle' | 'testing' | 'failed' | 'passed' | 'proving' | 'exposed' | 'cleared'
type Show = { stage: Stage; runs: boolean[]; id: number }

const nothing: Show = { stage: 'idle', runs: [], id: 0 }
const emptyTray: boolean[] = Array(TESTS).fill(false)
const countWins = (runs: boolean[]) => runs.filter(Boolean).length

const drawResult = Object.fromEntries(
  levelIds.map((level) => [
    level,
    (won: boolean) => (
      <Thing kind={level} mood={won ? 'noticed' : 'scared'} color={won ? 'var(--color-sky)' : 'var(--color-pink)'} className="size-full" />
    ),
  ]),
) as Record<LevelId, (won: boolean) => ReactNode>

export function Gauntlet() {
  const [level, setLevel] = useState<LevelId>(levelIds[0])
  const [edit, setEdit] = useState<Edit | null>(null)
  const [show, setShow] = useState<Show>(nothing)
  const [attempts, setAttempts] = useState<Record<string, number>>({})
  const [stars, setStars] = useState<LevelId[]>([])
  const [partying, setPartying] = useState(false)

  const words: LevelText = text.levels[level]
  const editKey = `${level} ${edit?.slot} ${edit?.choice}`
  const attempt = attempts[editKey] ?? 0

  const { stage, runs, id } = show
  const shown = useReveal(runs.length, stage === 'testing' ? TEST_MS : PROOF_MS, id)
  const allIn = shown === runs.length

  useEffect(() => {
    const to = (next: Partial<Show>, ms: number) => {
      const timer = setTimeout(() => setShow((s) => ({ ...s, ...next })), ms)
      return () => clearTimeout(timer)
    }
    if (stage === 'testing' && allIn) return to({ stage: countWins(runs) >= PASS_MARK ? 'passed' : 'failed' }, 250)
    if (stage === 'passed') return to({ stage: 'proving', runs: runTests(level, edit, attempt - 1, PROOF_RUNS), id: id + 1 }, VICTORY_MS)
    if (stage === 'proving' && allIn) return to({ stage: countWins(runs) >= PROOF_MARK ? 'cleared' : 'exposed' }, 350)
    if (stage === 'cleared') setStars((s) => (s.includes(level) ? s : [...s, level]))
  }, [stage, runs, id, allIn, level, edit, attempt])

  const test = () => {
    setAttempts((a) => ({ ...a, [editKey]: attempt + 1 }))
    setShow((s) => ({ stage: 'testing', runs: runTests(level, edit, attempt, TESTS), id: s.id + 1 }))
  }
  const clear = () => setShow((s) => ({ ...nothing, id: s.id + 1 }))
  const goTo = (id: LevelId) => {
    setLevel(id)
    setPartying(false)
    setEdit(null)
    clear()
  }
  const pickWord = (slot: string, choice: number) => {
    if (choice === 0 && edit?.slot !== slot) return
    setEdit(choice === 0 ? null : { slot, choice })
    clear()
  }

  const wins = countWins(runs.slice(0, shown))
  const over = stage === 'failed' || stage === 'exposed' || stage === 'cleared'
  const says = fill(text[stage], { wins: stage === 'proving' ? countWins(runTests(level, edit, attempt - 1, TESTS)) : wins })
  const mood: BotMood = stage === 'testing' ? 'busy' : stage === 'idle' ? 'happy' : 'proud'
  const broken = edit
    ? words.words[edit.slot][edit.choice].fails
    : Object.values(words.words).find((choices) => choices[0].fails)![0].fails
  const here = levelIds.indexOf(level)
  const next = [...levelIds.slice(here + 1), ...levelIds.slice(0, here)].find((l) => !stars.includes(l))
  const onward =
    stage !== 'cleared' ? null : next ? (
      <ToyButton onClick={() => goTo(next)}>
        {text.next}
        <ArrowRight className="size-5" strokeWidth={3} aria-hidden />
      </ToyButton>
    ) : (
      <ToyButton onClick={() => setPartying(true)}>
        <PartyPopper className="size-5" aria-hidden />
        {text.party.open}
      </ToyButton>
    )

  return (
    <section className="bg-floor-gauntlet">
      <div className="mx-auto max-w-5xl px-4 pt-12 pb-14 sm:px-6">
        <h2 className="mx-auto mb-5 max-w-[34rem] text-4xl font-extrabold">{text.title}</h2>
        <Beat lines={text.before} />

        <div className="mt-10 flex justify-between gap-1 sm:justify-start sm:gap-3">
          {levelIds.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => goTo(l)}
              aria-current={l === level && !partying}
              className={`relative flex flex-1 flex-col items-center rounded-chip px-1 pt-2 pb-1 text-sm font-bold sm:w-28 sm:flex-none sm:text-base ${
                l === level && !partying ? 'bg-board' : 'hover:bg-board/50'
              }`}
            >
              <Thing
                kind={l}
                mood={stars.includes(l) ? 'noticed' : 'calm'}
                color={stars.includes(l) ? 'var(--color-sky)' : 'var(--color-yellow)'}
                className="h-10 w-12 sm:h-12 sm:w-14"
              />
              {text.levels[l].name}
              {stars.includes(l) && (
                <motion.span initial={{ scale: 0, rotate: -120 }} animate={{ scale: 1, rotate: 0 }} className="absolute -top-1 right-1 sm:right-4">
                  <Star className="size-6 fill-yellow text-ink" strokeWidth={2.5} aria-hidden />
                </motion.span>
              )}
            </button>
          ))}
        </div>

        {partying ? (
          <Party />
        ) : (
          <>
            <p className="mt-5 text-lg leading-snug">
              <strong>{text.jobLabel}</strong> {words.job}
            </p>
            <div className="mt-2">
              <PickPrompt
                key={level}
                sentence={words.sentence}
                words={Object.fromEntries(Object.entries(words.words).map(([slot, choices]) => [slot, choices.map((c) => c.word)]))}
                picked={Object.fromEntries(Object.keys(words.words).map((slot) => [slot, edit?.slot === slot ? edit.choice : 0]))}
                onPick={pickWord}
                hint={text.pickHint}
              />
              <div className="mt-2 flex flex-wrap gap-1">
                <ToyButton onClick={test} disabled={stage === 'testing' || stage === 'passed' || stage === 'proving'}>
                  <FlaskConical className="size-5" aria-hidden />
                  {text.run}
                </ToyButton>
                <ToyButton onClick={() => goTo(level)} quiet>
                  <RotateCcw className="size-4" strokeWidth={3} aria-hidden />
                  {text.undo}
                </ToyButton>
              </div>
            </div>

            <div className="mt-4 rounded-board bg-board p-4 sm:p-6">
              <div className="flex min-h-28 items-center gap-4">
                <Bot mood={mood} className="w-16 shrink-0 overflow-visible sm:w-20" />
                <div aria-live="polite">
                  {stage === 'passed' ? (
                    <motion.p
                      initial={{ scale: 2.4, rotate: 8, opacity: 0 }}
                      animate={{ scale: 1, rotate: -3, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 17 }}
                      className="inline-block rounded-chip border-4 border-blue px-4 py-1 text-3xl font-extrabold text-blue"
                    >
                      {says}
                    </motion.p>
                  ) : (
                    <p className="text-xl leading-snug font-bold sm:text-2xl">{says}</p>
                  )}
                  {over && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="mt-1 text-lg leading-snug">
                      {stage === 'exposed' && (
                        <p>
                          <strong>{fill(text.exposedTruth, { losses: PROOF_RUNS - wins })}</strong>
                        </p>
                      )}
                      <p>{stage === 'cleared' ? text.clearedTruth : broken}</p>
                    </motion.div>
                  )}
                </div>
                {onward && <div className="ml-auto hidden shrink-0 sm:block">{onward}</div>}
              </div>
              {onward && <div className="mt-2 sm:hidden">{onward}</div>}

              <div className="mt-3 max-w-2xl" aria-hidden>
                <DropGrid
                  items={runs.length ? runs : emptyTray}
                  shown={shown}
                  id={`${level} ${id}`}
                  draw={drawResult[level]}
                  className="gap-1 sm:gap-2"
                />
              </div>
            </div>

          </>
        )}

        <div className="pt-12">
          <Beat lines={text.after} />
        </div>
      </div>
      <WonkyEdge className="text-floor-sandbox" />
    </section>
  )
}
