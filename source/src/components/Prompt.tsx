import { motion } from 'framer-motion'
import { ArrowLeftRight } from 'lucide-react'
import { copy } from '../data/copy'
import { fill, pick, type Slot, type Swaps } from '../sim/prompt'

type Props = { swaps: Swaps; onSwap: (slot: Slot) => void; nudge?: boolean }

export function Prompt({ swaps, onSwap, nudge }: Props) {
  const parts = copy.prompt.sentence.split(/(\{\w+\})/)
  return (
    <p className="text-[1.65rem] leading-[1.75] font-semibold text-balance sm:text-4xl sm:leading-[1.6] lg:text-[2rem]">
      {parts.map((part, i) => {
        const slot = part.match(/^\{(\w+)\}$/)?.[1] as Slot | undefined
        return slot ? (
          <Word key={slot} slot={slot} swapped={swaps[slot]} onSwap={onSwap} nudge={nudge} delay={i * 0.12} />
        ) : (
          part
        )
      })}
    </p>
  )
}

type WordProps = { slot: Slot; swapped: boolean; onSwap: (slot: Slot) => void; nudge?: boolean; delay: number }

function Word({ slot, swapped, onSwap, nudge, delay }: WordProps) {
  const pair = copy.prompt.words[slot]
  const now = pick(pair, swapped)
  const other = pick(pair, !swapped)
  return (
    <motion.button
      type="button"
      onClick={() => onSwap(slot)}
      aria-label={fill(copy.prompt.swapHint, { from: now, to: other })}
      title={fill(copy.prompt.swapHint, { from: now, to: other })}
      animate={nudge ? { rotate: [0, -3, 3, -2, 0] } : { rotate: swapped ? -2 : 0 }}
      transition={nudge ? { duration: 0.7, delay, repeat: Infinity, repeatDelay: 2.4 } : { type: 'spring', stiffness: 500, damping: 14 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.9 }}
      className={`inline-flex items-center gap-2 rounded-chip px-3 align-baseline leading-[1.35] font-bold text-white transition-colors ${
        swapped ? 'bg-pink' : 'bg-blue'
      }`}
    >
      <span className="grid">
        {pair.map((word) => (
          <motion.span
            key={word}
            className="col-start-1 row-start-1 text-center"
            initial={false}
            animate={word === now ? { rotateX: 0, opacity: 1 } : { rotateX: 90, opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            {word}
          </motion.span>
        ))}
      </span>
      <ArrowLeftRight className="size-4 shrink-0 sm:size-5" strokeWidth={3} aria-hidden />
    </motion.button>
  )
}
