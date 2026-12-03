import { useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play, X } from 'lucide-react'
import { sfx } from '../game/sound'

// Build the timeline of one guided set: 3s get-ready, slow holds, then quick flicks.
function buildPlan(l) {
  const plan = [{ kind: 'ready', secs: 3 }]
  for (let i = 0; i < l.reps; i++) {
    plan.push({ kind: 'squeeze', secs: l.hold, rep: i + 1, of: l.reps })
    plan.push({ kind: 'relax', secs: l.relax, rep: i + 1, of: l.reps })
  }
  for (let i = 0; i < l.flicks; i++) {
    plan.push({ kind: 'flick', secs: 1, rep: i + 1, of: l.flicks })
    plan.push({ kind: 'flickRelax', secs: 1, rep: i + 1, of: l.flicks })
  }
  return plan
}

const LABEL = {
  ready: { title: 'Get ready', hint: 'Sit or lie comfortably. Breathe normally.', color: '#94a3b8' },
  squeeze: { title: 'Squeeze & lift', hint: 'Tighten and lift. Keep breathing — belly, glutes and thighs relaxed.', color: '#22d3ee' },
  relax: { title: 'Relax fully', hint: 'Let go completely. Slow breath out.', color: '#a78bfa' },
  flick: { title: 'Quick squeeze', hint: 'Fast squeeze…', color: '#fbbf24' },
  flickRelax: { title: 'Release', hint: '…and release.', color: '#a78bfa' },
}

export default function KegelSession({ open, level, setNumber, soundOn, onComplete, onClose }) {
  const plan = useMemo(() => buildPlan(level), [level])
  const total = plan.reduce((a, p) => a + p.secs, 0)
  const [t, setT] = useState(0)
  const [paused, setPaused] = useState(false)
  const [done, setDone] = useState(false)
  const reported = useRef(false)

  useEffect(() => {
    if (!open) return
    setT(0)
    setPaused(false)
    setDone(false)
    reported.current = false
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    if (!open || paused || done) return
    const id = setInterval(() => setT((x) => x + 1), 1000)
    return () => clearInterval(id)
  }, [open, paused, done])

  // where are we in the plan?
  let acc = 0
  let idx = plan.length - 1
  for (let i = 0; i < plan.length; i++) {
    if (t < acc + plan[i].secs) {
      idx = i
      break
    }
    acc += plan[i].secs
  }
  const seg = plan[idx]
  const left = Math.max(0, acc + seg.secs - t)

  // cue on each new segment
  useEffect(() => {
    if (!open || done) return
    if (soundOn && (seg.kind === 'squeeze' || seg.kind === 'flick')) sfx.tick()
    if (navigator.vibrate && navigator.userActivation?.hasBeenActive !== false && seg.kind !== 'ready') navigator.vibrate(seg.kind === 'squeeze' || seg.kind === 'flick' ? 60 : 20)
  }, [idx]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (open && t >= total && !reported.current) {
      reported.current = true
      setDone(true)
      onComplete()
      if (soundOn) sfx.success()
    }
  }, [t, total, open, onComplete, soundOn])

  if (!open) return null
  const lab = LABEL[seg.kind]
  const squeezing = seg.kind === 'squeeze' || seg.kind === 'flick'
  const pct = Math.min(t / total, 1)

  return (
    <div className="anim-fade-in fixed inset-0 z-[55] flex flex-col bg-[#05060f]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(500px_400px_at_50%_30%,rgba(34,211,238,0.18),transparent_70%)]" />
      <div className="relative z-10 mx-auto flex w-full max-w-md items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))]">
        <div>
          <div className="font-display text-[10px] font-bold tracking-[0.35em] text-cyan-300">PELVIC FLOOR · LEVEL {level.level}</div>
          <div className="font-display text-lg font-black text-white">Set {setNumber} · {level.name}</div>
        </div>
        <button onClick={onClose} className="rounded-full bg-white/5 p-2.5 text-slate-400 hover:text-white" aria-label="Close session">
          <X size={20} />
        </button>
      </div>
      <div className="relative z-10 mx-auto mt-3 w-full max-w-md px-5">
        <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-[width] duration-1000 ease-linear" style={{ width: `${pct * 100}%` }} />
        </div>
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-6 text-center">
        {done ? (
          <div className="anim-pop">
            <div className="text-7xl">🎯</div>
            <h2 className="mt-4 font-display text-3xl font-black text-white">Set complete!</h2>
            <p className="mt-2 text-slate-300">
              {setNumber >= 3 ? 'Daily goal reached — your Pelvic Floor streak is safe today. 🔥' : `${3 - setNumber} more set${3 - setNumber === 1 ? '' : 's'} today to keep the streak.`}
            </p>
            <button onClick={onClose} className="btn-primary mt-8 w-full rounded-2xl px-10 py-4 font-display font-bold tracking-wider text-white">
              DONE
            </button>
          </div>
        ) : (
          <>
            <div className="relative flex h-72 w-72 items-center justify-center">
              <div
                className="absolute h-60 w-60 rounded-full ease-in-out"
                style={{
                  transform: `scale(${squeezing ? 0.62 : 1})`,
                  transition: `transform ${squeezing ? 0.6 : 1.2}s ease-in-out`,
                  background: `radial-gradient(circle at 35% 30%, #ecfeff, ${lab.color} 55%, #1e1b4b 95%)`,
                  boxShadow: `0 0 80px 10px ${lab.color}66`,
                }}
              />
              <div className="relative">
                <div className="font-display text-lg font-bold text-white drop-shadow">{lab.title}</div>
                <div className="font-display text-6xl font-black text-white drop-shadow">{left}</div>
              </div>
            </div>
            <p className="min-h-[40px] max-w-xs text-sm text-slate-300">{lab.hint}</p>
            {seg.rep && (
              <div className="mt-2 font-display text-xs font-bold tracking-widest text-slate-400">
                {seg.kind.startsWith('flick') ? 'QUICK FLICK' : 'SQUEEZE'} {seg.rep}/{seg.of}
              </div>
            )}
            <button onClick={() => setPaused(!paused)} className="mt-6 flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold text-white">
              {paused ? <Play size={16} /> : <Pause size={16} />} {paused ? 'Resume' : 'Pause'}
            </button>
            <p className="mt-4 text-[11px] text-slate-600">The set only counts when you finish it.</p>
          </>
        )}
      </div>
    </div>
  )
}
