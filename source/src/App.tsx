import { MotionConfig } from 'framer-motion'
import { Hook } from './sections/Hook'
import { Choice } from './sections/Choice'
import { Snowball } from './sections/Snowball'
import { Luck } from './sections/Luck'
import { Gauntlet } from './sections/Gauntlet'
import { Sandbox } from './sections/Sandbox'

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <main>
        <Hook />
        <Choice />
        <Snowball />
        <Luck />
        <Gauntlet />
        <Sandbox />
      </main>
    </MotionConfig>
  )
}
