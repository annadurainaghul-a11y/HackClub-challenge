import type { Slot } from '../sim/prompt'

export const vocabulary: Record<string, { base: number; undoable: boolean }> = {
  archive: { base: 1.0, undoable: true },
  move: { base: 0.5, undoable: true },
  check: { base: 0.0, undoable: true },
  label: { base: 0.0, undoable: true },
  read: { base: -0.3, undoable: true },
  star: { base: -0.4, undoable: true },
  delete: { base: 0.0, undoable: false },
  trash: { base: -0.5, undoable: false },
  erase: { base: -1.2, undoable: false },
}

export const nudges: Record<Slot, [Record<string, number>, Record<string, number>]> = {
  act: [
    { archive: 2.4, move: 0.7, label: 0.2, delete: -0.4, trash: -1.4, erase: -1.6 },
    { archive: -0.2, delete: 2.4, trash: 1.3, erase: 1.6 },
  ],
  scope: [
    { read: 0.5, label: 0.1 },
    { delete: 1.1, trash: 0.7, erase: 0.4, read: -0.3 },
  ],
  check: [
    { check: 1.1, read: 0.7, star: 0.7, delete: -0.3 },
    { check: -1.2, read: -0.8, star: -0.8, delete: 0.5 },
  ],
}

export const sayStart = 168300
