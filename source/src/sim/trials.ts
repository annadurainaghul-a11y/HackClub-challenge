import { TRIALS, trialData, type TrialData } from '../data/trials'
import { dice, hash } from './dice'
import type { Fate } from './inboxAgent'
import type { Swaps } from './prompt'

export const trialKey = (s: Swaps) =>
  [s.act ? 'clear' : 'archive', s.scope ? 'old' : 'unread', s.check ? 'assume' : 'verify'].join(' ')

const letters: Record<string, Fate> = { k: 'kept', a: 'archived', d: 'deleted' }

const FIRST_BATCH = 28000

export function runBatch(key: string, batch: number, data: TrialData = trialData[key]): Fate[] {
  if (data.measured) {
    const runs = [...data.measured.replace(/\s/g, '')].map((c) => letters[c])
    if (runs.length !== TRIALS || runs.includes(undefined as never))
      throw new Error(`trials.ts, "${key}": measured needs exactly ${TRIALS} letters, each k, a or d. It has ${runs.length}.`)
    return runs
  }
  const roll = dice(hash(`${key} ${FIRST_BATCH + batch}`))
  return Array.from({ length: TRIALS }, () => {
    const r = roll() * 100
    return r < data.rates.kept ? 'kept' : r < data.rates.kept + data.rates.archived ? 'archived' : 'deleted'
  })
}
