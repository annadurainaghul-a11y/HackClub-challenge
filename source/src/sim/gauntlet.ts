import { diceStart, successRates, type LevelId } from '../data/gauntlet'
import { dice, hash } from './dice'

export type Edit = { slot: string; choice: number }

export const successRate = (level: LevelId, edit: Edit | null): number =>
  edit ? successRates[level][edit.slot][edit.choice] : Object.values(successRates[level])[0][0]

export function runTests(level: LevelId, edit: Edit | null, attempt: number, count: number): boolean[] {
  const rate = successRate(level, edit)
  const which = edit ? `${edit.slot} ${edit.choice}` : 'original'
  const roll = dice(hash(`${level} ${which} ${count} ${diceStart[level] + attempt}`))
  return Array.from({ length: count }, () => roll() * 100 < rate)
}
