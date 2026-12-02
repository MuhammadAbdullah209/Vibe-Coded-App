import { useState } from 'react'
import { Clock, Lock, ShieldCheck, Sun } from 'lucide-react'
import { Sheet } from './ui'

export default function DayWatches({ watches, fullDayStreak, onLog }) {
  const [active, setActive] = useState(null)
  const w = watches.find((x) => x.key === active)

  return (
    <div className="glass anim-fade-up rounded-3xl p-5">
      <div className="mb-1 flex items-center justify-between">
        <h3 className="font-display text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Day Watches</h3>
        <span className="flex items-center gap-1 rounded-full border border-amber-300/30 bg-gradient-to-r from-amber-400/15 to-indigo-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-100">
          <Sun size={12} /> Full-Day streak · {fullDayStreak}
        </span>
      </div>
      <p className="mb-4 text-xs text-slate-500">Every part of the day is its own battle. Each watch can only be logged during its window — no back-filling, no shortcuts.</p>

      <div className="grid grid-cols-2 gap-3">
        {watches.map((x) => (
          <WatchTile key={x.key} w={x} onOpen={() => setActive(x.key)} />
        ))}
      </div>

      <Sheet open={!!w} onClose={() => setActive(null)} title={w?.label} accent={w?.color}>
        {w && (
          <div className="pb-3">
            <div className="flex items-center gap-3 rounded-2xl p-3" style={{ background: `${w.color}14` }}>
              <span className="text-4xl">{w.icon}</span>
              <div>
                <div className="text-xs uppercase tracking-widest text-slate-400">{w.span}</div>
                <div className="font-display text-lg font-black text-white">🔥 {w.streak}-day streak</div>
              </div>
            </div>
            {w.window.open && !w.logged ? (
              <>
                <h3 className="mt-5 text-xl font-bold text-white">{w.question}</h3>
                <p className="mt-1 text-sm text-slate-400">{w.hint}</p>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <button
                    onClick={() => {
                      onLog(w.key, true)
                      setActive(null)
                    }}
                    className="rounded-2xl border border-emerald-400/40 bg-emerald-400/10 p-4 text-center active:scale-95"
                  >
                    <div className="text-3xl">🛡️</div>
                    <div className="mt-1 font-display font-black text-white">HELD</div>
                    <div className="text-[11px] text-slate-400">+20 XP</div>
                  </button>
                  <button
                    onClick={() => {
                      onLog(w.key, false)
                      setActive(null)
                    }}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-center active:scale-95"
                  >
                    <div className="text-3xl">🔁</div>
                    <div className="mt-1 font-display font-black text-white">SLIPPED</div>
                    <div className="text-[11px] text-slate-400">Honesty still counts</div>
                  </button>
                </div>
                <p className="mt-4 text-center text-[11px] text-slate-500">Once logged, this watch is sealed for today — it can’t be changed.</p>
              </>
            ) : (
              <div className="mt-5 rounded-2xl bg-white/5 p-4 text-sm text-slate-300">
                {w.logged
                  ? `Sealed: you ${w.logged === 'held' ? 'held' : 'slipped on'} this watch. It reopens at ${w.key === 'morning' ? '5 AM' : '6 PM'}.`
                  : `This watch is closed. It opens at ${w.window.opensAt} and closes at ${w.window.closesAt}. Missing it breaks the streak.`}
              </div>
            )}
          </div>
        )}
      </Sheet>
    </div>
  )
}

function WatchTile({ w, onOpen }) {
  const open = w.window.open && !w.logged
  let status
  if (w.logged === 'held') status = { text: 'Held ✓', cls: 'text-emerald-300', icon: ShieldCheck }
  else if (w.logged === 'slip') status = { text: 'Slip logged', cls: 'text-pink-300', icon: ShieldCheck }
  else if (open) status = { text: `Open · closes ${w.window.closesAt ?? (w.key === 'morning' ? '6 PM' : '4 AM')}`, cls: 'text-white', icon: Clock }
  else status = { text: `Opens ${w.window.opensAt}`, cls: 'text-slate-500', icon: Lock }
  const Icon = status.icon

  return (
    <button
      onClick={onOpen}
      className={`relative overflow-hidden rounded-2xl border p-3.5 text-left transition active:scale-[0.97]`}
      style={{
        borderColor: open ? w.color : 'rgba(255,255,255,0.08)',
        background: `linear-gradient(150deg, ${w.color}22, rgba(10,14,36,0.6) 70%)`,
        boxShadow: open ? `0 0 24px -6px ${w.color}` : undefined,
      }}
    >
      <div className="flex items-start justify-between">
        <span className="text-2xl">{w.icon}</span>
        <span className="text-right">
          <span className="block font-display text-2xl font-black leading-none text-white">{w.streak}</span>
          <span className="text-[9px] uppercase tracking-wider text-slate-400">day streak</span>
        </span>
      </div>
      <div className="mt-2 text-sm font-semibold text-white">{w.label}</div>
      <div className={`flex items-center gap-1 text-[11px] ${status.cls}`}>
        <Icon size={11} /> {status.text}
      </div>
      <div className="mt-2.5 flex gap-1">
        {w.recent.map((d) => (
          <span
            key={d.date}
            title={d.date}
            className="h-1.5 flex-1 rounded-full"
            style={{ background: d.v === 'held' ? w.color : d.v === 'slip' ? '#f472b6' : 'rgba(255,255,255,0.08)' }}
          />
        ))}
      </div>
      <div className="mt-1.5 text-[10px] text-slate-500">Best: {w.best} {w.best === 1 ? 'day' : 'days'}</div>
      {open && <span className="absolute right-2 top-2 h-2 w-2 animate-ping rounded-full" style={{ background: w.color }} />}
    </button>
  )
}
