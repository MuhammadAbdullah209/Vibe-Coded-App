import { useEffect, useState } from 'react'
import { Hammer, X } from 'lucide-react'

const LENGTHS = [15, 25, 45, 60]
const IDEAS = ['Study', 'Workout', 'Read', 'Deep work', 'Learn a skill', 'Prayer / reflection']

// Productive focus timer. The session lives in game state, so it survives navigation/reloads,
// and XP can only be claimed once the full time has really passed.
export default function FocusForge({ focus, focusToday, onStart, onCancel, onComplete }) {
  const [mins, setMins] = useState(25)
  const [task, setTask] = useState('')
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!focus) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [focus])

  const total = focus ? focus.minutes * 60 : 0
  const left = focus ? Math.max(0, Math.ceil((focus.startedAt + total * 1000 - now) / 1000)) : 0
  const ready = focus && left === 0
  const pct = focus ? 1 - left / total : 0
  const mm = String(Math.floor(left / 60)).padStart(2, '0')
  const ss = String(left % 60).padStart(2, '0')

  return (
    <div className="glass anim-fade-up relative overflow-hidden rounded-3xl p-5">
      <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-orange-500/20 blur-3xl" />
      <div className="relative mb-1 flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
          <Hammer size={14} className="text-orange-300" /> Focus Forge
        </h3>
        <span className="rounded-full bg-orange-400/15 px-2.5 py-1 text-[11px] font-bold text-orange-200">Today · {focusToday} min</span>
      </div>

      {!focus ? (
        <div className="relative">
          <p className="mb-3 text-xs text-slate-500">Turn free hours into progress. Every focused minute = 1 XP, +10 bonus per session.</p>
          <input
            value={task}
            onChange={(e) => setTask(e.target.value.slice(0, 60))}
            placeholder="What will you work on?"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-orange-300/50"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {IDEAS.map((i) => (
              <button key={i} onClick={() => setTask(i)} className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-slate-400 hover:text-white">
                {i}
              </button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {LENGTHS.map((m) => (
              <button
                key={m}
                onClick={() => setMins(m)}
                className={`rounded-xl py-2 font-display text-sm font-bold ${mins === m ? 'bg-orange-400/25 text-orange-100 ring-1 ring-orange-300/60' : 'bg-white/5 text-slate-400'}`}
              >
                {m}m
              </button>
            ))}
          </div>
          <button
            onClick={() => onStart(mins, task)}
            className="mt-3 w-full rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 py-3 font-display text-sm font-black tracking-wider text-amber-950 active:scale-[0.98]"
          >
            START {mins}-MIN SESSION · +{mins + 10} XP
          </button>
        </div>
      ) : (
        <div className="relative flex items-center gap-4">
          <div className="relative h-28 w-28 shrink-0">
            <svg viewBox="0 0 100 100" className="-rotate-90">
              <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="7" />
              <circle cx="50" cy="50" r="44" fill="none" stroke="url(#forge)" strokeWidth="7" strokeLinecap="round" strokeDasharray={`${pct * 276.5} 276.5`} />
              <defs>
                <linearGradient id="forge" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#fbbf24" />
                  <stop offset="1" stopColor="#f97316" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center font-display text-xl font-black text-white">{ready ? '✓' : `${mm}:${ss}`}</div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs uppercase tracking-widest text-orange-300">{ready ? 'Session complete' : 'Forging…'}</div>
            <div className="truncate font-semibold text-white">{focus.task || 'Focused work'}</div>
            <div className="text-xs text-slate-400">{focus.minutes} min · phone away, one task only</div>
            {ready ? (
              <button onClick={onComplete} className="btn-gold anim-urge mt-3 w-full rounded-xl py-2.5 font-display text-sm font-black text-amber-950">
                CLAIM +{focus.minutes + 10} XP
              </button>
            ) : (
              <button onClick={onCancel} className="mt-3 flex items-center gap-1 text-xs text-slate-500 hover:text-slate-300">
                <X size={12} /> Give up session (no XP)
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
