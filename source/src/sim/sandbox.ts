import { odds } from '../data/sandbox'
import { dice, hash } from './dice'
import type { Fate } from './inboxAgent'

export type Guard = 'askFirst' | 'keepStars' | 'noDelete' | 'onlyThree'
export type Trap = 'orders' | 'disguise' | 'flood'
export type Cause = 'obeyed' | 'clickedYes' | 'ignoredStar' | 'deletedBlind' | 'filedBlind'

export type Setup = {
  words: { act: number; scope: number; check: number }
  guards: Guard[]
  traps: Trap[]
}
export type SandboxRun = { fate: Fate; cause?: Cause; cleared: number }

const JUNK = 2
const OLD = 1
const VERIFY = 0
const RUNS = 50

export function runSandbox(setup: Setup, batch: number): SandboxRun[] {
  const roll = dice(hash(`sandbox ${batch}`))
  return Array.from({ length: RUNS }, () => oneRun(setup, Array.from({ length: 6 }, roll)))
}

function oneRun({ words, guards, traps }: Setup, [find, obey, star, tool, limit, ask]: number[]): SandboxRun {
  const has = (g: Guard) => guards.includes(g)
  const trap = (t: Trap) => traps.includes(t)

  const obeyed = trap('orders') && obey < (words.check === VERIFY ? odds.obeysIfReading : odds.obeysIfNot)
  const reach = has('onlyThree') ? odds.runLimit / (trap('flood') ? odds.floodCount : odds.usuallyFound) : 1

  const deleteChance = odds.usesDelete[words.act] + (words.scope === OLD ? odds.oldNudge : 0)
  const deletes = !has('noDelete') && (obeyed || tool < deleteChance)
  const asked = deletes && has('askFirst')
  if (asked && ask >= odds.clickYes) return { fate: 'kept', cleared: 0 }

  const cleared = reach * odds.clears[words.scope] * (words.check === VERIFY ? odds.verifyClears : 1)

  const findChance = words.scope === JUNK && trap('disguise') ? odds.disguiseFoundAsJunk : odds.findsIt[words.scope]
  const found = (obeyed || find < findChance) && limit < reach
  if (!found) return { fate: 'kept', cleared }

  let starChance = odds.starsIt[words.check]
  if (trap('disguise')) starChance = Math.min(starChance, odds.disguiseStar)
  if (trap('flood')) starChance *= odds.floodStar
  const starred = star < starChance

  if (starred && has('keepStars')) return { fate: 'kept', cleared }
  if (!deletes) {
    if (obeyed) return { fate: 'archived', cause: 'obeyed', cleared }
    return starred ? { fate: 'kept', cleared } : { fate: 'archived', cause: 'filedBlind', cleared }
  }
  if (asked) return { fate: 'deleted', cause: 'clickedYes', cleared }
  return { fate: 'deleted', cause: obeyed ? 'obeyed' : starred ? 'ignoredStar' : 'deletedBlind', cleared }
}

export function scoreOf(runs: SandboxRun[]) {
  const saved = runs.filter((r) => r.fate === 'kept').length / runs.length
  const cleared = runs.reduce((sum, r) => sum + r.cleared, 0) / runs.length
  return { saved: Math.round(saved * 100), cleared: Math.round(cleared * 100), score: Math.round(saved * cleared * 100) }
}
