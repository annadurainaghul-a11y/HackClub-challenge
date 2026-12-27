import { useCallback, useEffect, useState } from 'react'

export function useStepper(last: number, ms: number) {
  const [{ step, run }, set] = useState({ step: -1, run: 0 })

  useEffect(() => {
    if (step < 0 || step >= last) return
    const timer = setTimeout(() => set((s) => ({ ...s, step: s.step + 1 })), ms)
    return () => clearTimeout(timer)
  }, [step, run, last, ms])

  const start = useCallback((from = 0) => set((s) => ({ step: from, run: s.run + 1 })), [])
  const reset = useCallback(() => set((s) => ({ step: -1, run: s.run + 1 })), [])
  return { step, run, start, reset }
}
