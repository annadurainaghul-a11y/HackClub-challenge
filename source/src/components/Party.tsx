import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { PartyPopper } from 'lucide-react'
import { copy } from '../data/copy'
import { levelIds } from '../data/gauntlet'
import { Bot } from './Bot'
import { Thing } from './Thing'
import { ToyButton } from './ToyButton'

const text = copy.gauntlet.party

const CAKE_MS = 1700

const colors = ['var(--color-pink)', 'var(--color-yellow)', 'var(--color-sky)', 'var(--color-blue)']
const confetti = Array.from({ length: 44 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  background: colors[i % colors.length],
  width: 8 + (i % 3) * 4,
  height: 12 + (i % 4) * 3,
  animationDelay: `${((i * 53) % 90) / 100}s`,
  '--spin': `${(i % 2 ? 1 : -1) * (300 + (i % 5) * 90)}deg`,
}))

export function Party() {
  const [round, setRound] = useState(0)
  const [cake, setCake] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setCake(true), CAKE_MS)
    return () => clearTimeout(timer)
  }, [round])

  const again = () => {
    setCake(false)
    setRound((r) => r + 1)
  }

  return (
    <motion.div
      initial={{ scale: 0.94, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 18 }}
      className="relative mt-5 overflow-hidden rounded-board bg-board px-4 pt-6 pb-6 text-center sm:px-6"
    >
      <div key={round} className="pointer-events-none absolute inset-0" aria-hidden>
        {confetti.map((style, i) => (
          <span key={i} className="confetti absolute top-0 rounded-[3px_2px_4px_2px]" style={style} />
        ))}
      </div>

      <p className="min-h-16 text-2xl leading-snug font-extrabold sm:min-h-10 sm:text-3xl" aria-live="polite">
        {cake ? text.reveal : text.hello}
      </p>

      <div className="mx-auto mt-2 h-52 max-w-md sm:h-60">
        {cake ? (
          <motion.div
            key="cake"
            className="h-full"
            style={{ originY: 1 }}
            initial={{ y: -260, scaleY: 1.1 }}
            animate={{ y: 0, scaleY: [1.1, 0.8, 1.06, 1] }}
            transition={{ y: { duration: 0.35, ease: 'easeIn' }, scaleY: { duration: 0.75, times: [0, 0.5, 0.78, 1] } }}
          >
            <Cake />
          </motion.div>
        ) : (
          <div className="flex h-full items-end justify-center">
            <Bot mood="proud" hat className="w-28 overflow-visible sm:w-32" />
          </div>
        )}
      </div>

      <div className="mt-4 flex min-h-16 items-end justify-center sm:min-h-[5.6rem] gap-2 sm:gap-5" aria-hidden>
        {levelIds.map((kind, i) => (
          <div key={kind} className="party-hop w-12 sm:w-20" style={{ animationDelay: `${i * -0.17}s` }}>
            <Thing kind={kind} mood="noticed" color={colors[(i + 1) % 3]} className="w-full" />
          </div>
        ))}
        {cake && <Bot mood="proud" hat className="w-14 overflow-visible sm:w-20" />}
      </div>

      <p className={`mt-5 text-lg leading-snug transition-opacity duration-500 ${cake ? '' : 'opacity-0'}`} aria-hidden={!cake}>
        {text.orderLabel} <strong>{text.order}</strong>
      </p>
      <div className="mt-3">
        <ToyButton onClick={again} quiet>
          <PartyPopper className="size-5" aria-hidden />
          {text.again}
        </ToyButton>
      </div>
    </motion.div>
  )
}

function Cake() {
  return (
    <svg viewBox="0 0 300 200" className="mx-auto h-full" role="img" aria-label={text.cake.join(' ')}>
      <path d="M10 182Q150 200 290 181Q294 194 150 198Q6 195 10 182Z" fill="var(--color-line)" />
      <path d="M32 72Q150 60 268 71L272 180Q150 194 28 181Z" fill="var(--color-yellow)" />
      <path
        d="M28 62Q150 46 272 61Q280 78 270 92Q260 104 250 90Q238 76 226 92Q214 110 200 92Q188 78 174 92Q160 108 146 92Q132 76 120 92Q108 108 94 92Q82 78 70 92Q56 106 46 92Q24 90 28 62Z"
        fill="var(--color-blue-soft)"
      />
      {[90, 150, 210].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 54V28`} stroke={i === 1 ? 'var(--color-pink)' : 'var(--color-blue)'} strokeWidth="8" strokeLinecap="round" />
          <path d={`M${x} 4Q${x + 9} 15 ${x} 22Q${x - 9} 15 ${x} 4Z`} fill="var(--color-yellow)" />
        </g>
      ))}
      <g fill="var(--color-pink)" fontSize="33" fontWeight="800" textAnchor="middle">
        <text x="150" y="132">{text.cake[0]}</text>
        <text x="150" y="170">{text.cake[1]}</text>
      </g>
    </svg>
  )
}
