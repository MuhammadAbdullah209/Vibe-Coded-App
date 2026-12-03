import { useMemo } from 'react'
import GuidedSession from './GuidedSession'
import { KEGEL_GOAL, kegelPlan } from '../game/training'

export default function KegelSession({ open, level, setNumber, soundOn, onComplete, onClose }) {
  const plan = useMemo(() => kegelPlan(level), [level])
  const left = KEGEL_GOAL - setNumber
  return (
    <GuidedSession
      open={open}
      plan={plan}
      kicker={`PELVIC FLOOR · LEVEL ${level.level}`}
      title={`Set ${setNumber} · ${level.name}`}
      doneText={left <= 0 ? 'Daily goal reached — your Pelvic Floor streak is safe today. 🔥' : `${left} more set${left === 1 ? '' : 's'} today to keep the streak.`}
      soundOn={soundOn}
      onComplete={onComplete}
      onClose={onClose}
    />
  )
}
