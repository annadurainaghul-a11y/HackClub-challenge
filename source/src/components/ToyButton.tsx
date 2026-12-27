import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

type Props = { onClick: () => void; quiet?: boolean; disabled?: boolean; children: ReactNode }

export function ToyButton({ onClick, quiet, disabled, children }: Props) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileHover={{ rotate: -1.5, scale: 1.03 }}
      whileTap={{ scale: 0.92, rotate: 2 }}
      className={`inline-flex min-h-11 items-center gap-2 rounded-chip px-4 text-lg font-bold disabled:cursor-wait disabled:opacity-50 ${
        quiet ? 'text-ink hover:bg-ink/10' : 'bg-ink text-white'
      }`}
    >
      {children}
    </motion.button>
  )
}
