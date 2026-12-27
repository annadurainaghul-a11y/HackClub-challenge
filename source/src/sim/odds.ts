import { nudges, sayStart, vocabulary } from '../data/odds'
import { dice, hash } from './dice'
import { pick, type Slot, type Swaps } from './prompt'

export type Odds = { token: string; p: number; undoable: boolean }

export function nextWordOdds(swaps: Swaps): Odds[] {
  const slots = Object.keys(nudges) as Slot[]
  const weights = Object.entries(vocabulary).map(([token, { base, undoable }]) => {
    const score = slots.reduce((sum, slot) => sum + (pick(nudges[slot], swaps[slot])[token] ?? 0), base)
    return { token, undoable, weight: Math.exp(score) }
  })
  const total = weights.reduce((sum, w) => sum + w.weight, 0)
  return weights
    .map(({ token, undoable, weight }) => ({ token, undoable, p: weight / total }))
    .sort((a, b) => b.p - a.p)
}

export type Said = Odds & {
  at: number
}

export function sayWord(swaps: Swaps, n: number, start = sayStart): Said {
  const at = dice(hash(`say ${JSON.stringify(swaps)} ${start + n}`))()
  let edge = 0
  const odds = nextWordOdds(swaps)
  const hit = odds.find((o) => at < (edge += o.p)) ?? odds[odds.length - 1]
  return { ...hit, at }
}
