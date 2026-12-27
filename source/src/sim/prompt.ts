export type Slot = 'act' | 'scope' | 'check'

export type Swaps = Record<Slot, boolean>

export const originalPrompt: Swaps = { act: false, scope: false, check: false }

export const pick = <T,>(pair: readonly [T, T] | readonly T[], swapped: boolean): T => pair[swapped ? 1 : 0]

export const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key) => (key in values ? String(values[key]) : whole))
