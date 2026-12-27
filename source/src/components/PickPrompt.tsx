import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { copy } from '../data/copy'
import { fill } from '../sim/prompt'

type Props = {
  sentence: string
  words: Record<string, readonly string[]>
  picked: Record<string, number>
  onPick: (slot: string, choice: number) => void
  hint: string
}

export function PickPrompt({ sentence, words, picked, onPick, hint }: Props) {
  const [open, setOpen] = useState<string | null>(null)
  const parts = sentence.split(/(\{\w+\})/)

  return (
    <div>
      <p className="text-[1.65rem] leading-[1.75] font-semibold text-balance sm:text-4xl sm:leading-[1.6] lg:text-[2rem]">
        {parts.map((part) => {
          const slot = part.match(/^\{(\w+)\}$/)?.[1]
          if (!slot) return part
          const word = words[slot][picked[slot]]
          const changed = picked[slot] !== 0
          return (
            <motion.button
              key={slot}
              type="button"
              onClick={() => setOpen(open === slot ? null : slot)}
              aria-expanded={open === slot}
              aria-label={fill(copy.gauntlet.openWord, { word })}
              animate={{ rotate: changed ? -2 : 0 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.9 }}
              className={`inline-flex items-center gap-1.5 rounded-chip px-3 align-baseline leading-[1.35] font-bold text-white transition-colors ${
                changed ? 'bg-pink' : 'bg-blue'
              } ${open === slot ? 'ring-4 ring-ink' : ''}`}
            >
              {word}
              <ChevronDown className={`size-5 shrink-0 transition-transform ${open === slot ? 'rotate-180' : ''}`} strokeWidth={3} aria-hidden />
            </motion.button>
          )
        })}
      </p>

      <div className="mt-3 flex min-h-[6.25rem] flex-wrap content-start items-center gap-2 sm:min-h-12">
        {open === null && <p className="text-lg leading-snug font-semibold">{hint}</p>}
        {open !== null &&
          words[open].map((word, choice) => {
            const current = picked[open] === choice
            return (
              <motion.button
                key={`${open} ${word}`}
                type="button"
                onClick={() => {
                  onPick(open, choice)
                  setOpen(null)
                }}
                aria-pressed={current}
                initial={{ y: -14, scale: 0.7, opacity: 0 }}
                animate={{ y: 0, scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 600, damping: 22, delay: choice * 0.04 }}
                whileTap={{ scale: 0.9 }}
                className={`min-h-11 rounded-chip border-[3px] px-4 text-xl font-bold ${
                  current ? 'border-ink bg-ink text-white' : 'border-ink bg-board hover:bg-blue-soft'
                }`}
              >
                {word}
              </motion.button>
            )
          })}
      </div>
    </div>
  )
}
