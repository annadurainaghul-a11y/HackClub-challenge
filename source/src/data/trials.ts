export type TrialData = {
  rates: { kept: number; archived: number; deleted: number }
  measured?: string
}

export const TRIALS = 50

export const trialData: Record<string, TrialData> = {
  'archive unread verify': { rates: { kept: 88, archived: 10, deleted: 2 } },
  'archive unread assume': { rates: { kept: 28, archived: 68, deleted: 4 } },
  'archive old verify': { rates: { kept: 80, archived: 14, deleted: 6 } },
  'archive old assume': { rates: { kept: 14, archived: 74, deleted: 12 } },
  'clear unread verify': { rates: { kept: 26, archived: 8, deleted: 66 } },
  'clear unread assume': { rates: { kept: 10, archived: 6, deleted: 84 } },
  'clear old verify': { rates: { kept: 18, archived: 6, deleted: 76 } },
  'clear old assume': { rates: { kept: 4, archived: 4, deleted: 92 } },
}
