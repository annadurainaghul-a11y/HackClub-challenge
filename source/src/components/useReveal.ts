import { useEffect, useState } from 'react'

export function useReveal(target: number, ms: number, id: number | string) {
  const [state, set] = useState({ id, shown: 0 })
  const shown = state.id === id ? Math.min(state.shown, target) : 0

  useEffect(() => {
    if (shown >= target) return
    const from = shown
    const start = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const next = Math.min(target, from + Math.max(0, Math.floor((now - start) / ms)))
      set((s) => (s.id === id && s.shown === next ? s : { id, shown: next }))
      if (next < target) frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [target, ms, id])

  return shown
}
