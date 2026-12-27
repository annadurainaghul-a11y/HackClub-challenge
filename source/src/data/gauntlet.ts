type Row = readonly [number, number, number, number]

export type LevelId = 'inbox' | 'refund' | 'sql' | 'calendar' | 'deploy'

export const levelIds: LevelId[] = ['inbox', 'refund', 'sql', 'calendar', 'deploy']

export const successRates: Record<LevelId, Record<string, Row>> = {
  inbox: { verb: [10, 70, 0, 0], which: [10, 30, 99, 20], kind: [10, 5, 15, 0] },
  refund: { who: [20, 0, 70, 0], what: [20, 10, 40, 99], when: [20, 15, 30, 0] },
  sql: { verb: [10, 99, 70, 0], who: [10, 10, 0, 5], where: [10, 0, 20, 0] },
  calendar: { often: [45, 5, 70, 99], what: [45, 0, 40, 30], who: [45, 35, 5, 0] },
  deploy: { verb: [15, 20, 15, 0], when: [15, 0, 15, 5], how: [15, 99, 70, 5] },
}

export const TESTS = 10
export const PASS_MARK = 9
export const PROOF_RUNS = 50
export const PROOF_MARK = 45

export const diceStart: Record<LevelId, number> = {
  inbox: 600,
  refund: 1700,
  sql: 600,
  calendar: 1100,
  deploy: 300,
}
