import { useEffect, useRef, useState } from 'react'
import { Pause, Play, X } from 'lucide-react'
import { sfx } from '../game/sound'

// Generic full-screen guided routine.
// plan: [{ secs, title, hint, color, tight?, cue?, step? }]
//   tight = orb contracts (squeeze / effort), cue = tick + vibrate when this step starts,
//   step  = small counter text such as "SQUEEZE 3/10".
export default function GuidedSession({ open, plan, kicker, title, doneTitle = 'Set complete!', doneText, soundOn, onComplete, onClose }) {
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

  // cue on each new step
  useEffect(() => {
    if (!open || done || idx === 0) return
    if (soundOn && seg.cue) sfx.tick()
    if (navigator.vibrate && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate(seg.cue ? 60 : 20)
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
  const pct = Math.min(t / total, 1)

  return (
    <div className="anim-fade-in fixed inset-0 z-[55] flex flex-col bg-[#05060f]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(500px_400px_at_50%_30%,rgba(34,211,238,0.18),transparent_70%)]" />
      <div className="relative z-10 mx-auto flex w-full max-w-md items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))]">
        <div>
          <div className="font-display text-[10px] font-bold tracking-[0.35em] text-cyan-300">{kicker}</div>
          <div className="font-display text-lg font-black text-white">{title}</div>
        </div>
        <button onClick={onClose} className="rounded-full bg-white/5 p-2.5 text-slate-400 hover:text-white" aria-label="Close session">
          <X size={20} />
        </button>
      </div>
      <div className="relative z-10 mx-auto mt-3 w-full max-w-md px-5">
        <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-[width] duration-1000 ease-linear" style={{ width: `${pct * 100}%` }} />
        </div>
        <div className="mt-1 text-right text-[10px] text-slate-500">{Math.max(0, total - t)}s left</div>
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-6 text-center">
        {done ? (
          <div className="anim-pop">
            <div className="text-7xl">🎯</div>
            <h2 className="mt-4 font-display text-3xl font-black text-white">{doneTitle}</h2>
            {doneText && <p className="mt-2 text-slate-300">{doneText}</p>}
            <button onClick={onClose} className="btn-primary mt-8 w-full rounded-2xl px-10 py-4 font-display font-bold tracking-wider text-white">
              DONE
            </button>
          </div>
        ) : (
          <>
            <div className="relative flex h-72 w-72 items-center justify-center">
              <div
                className="absolute h-60 w-60 rounded-full"
                style={{
                  transform: `scale(${seg.tight ? 0.62 : 1})`,
                  transition: `transform ${seg.tight ? 0.6 : 1.2}s ease-in-out`,
                  background: `radial-gradient(circle at 35% 30%, #ecfeff, ${seg.color} 55%, #1e1b4b 95%)`,
                  boxShadow: `0 0 80px 10px ${seg.color}66`,
                }}
              />
              <div className="relative px-6">
                <div className="font-display text-lg font-bold leading-tight text-white drop-shadow">{seg.title}</div>
                <div className="font-display text-6xl font-black text-white drop-shadow">{left}</div>
              </div>
            </div>
            <p className="min-h-[60px] max-w-xs text-sm leading-relaxed text-slate-300">{seg.hint}</p>
            {seg.step && <div className="mt-1 font-display text-xs font-bold tracking-widest text-slate-400">{seg.step}</div>}
            <button onClick={() => setPaused(!paused)} className="mt-6 flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold text-white">
              {paused ? <Play size={16} /> : <Pause size={16} />} {paused ? 'Resume' : 'Pause'}
            </button>
            <p className="mt-4 text-[11px] text-slate-600">It only counts when you finish the whole routine.</p>
          </>
        )}
      </div>
    </div>
  )
}
