import { useState } from 'react'
import { WISDOM } from '../data/wisdom'
import { BackHeader } from '../components/ui'

export default function Wisdom({ onBack }) {
  const tags = ['All', ...new Set(WISDOM.map((w) => w.tag))]
  const [tag, setTag] = useState('All')
  const [open, setOpen] = useState(null)
  const list = tag === 'All' ? WISDOM : WISDOM.filter((w) => w.tag === tag)

  return (
    <div className="space-y-5">
      <BackHeader title="Wisdom Tips" onBack={onBack} />
      <p className="-mt-2 text-sm text-slate-400">Short lessons on dopamine, urges and brain rewiring. Knowledge is armor.</p>

      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {tags.map((t) => (
          <button
            key={t}
            onClick={() => setTag(t)}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              tag === t ? 'border-amber-300/50 bg-amber-300/15 text-amber-200' : 'border-white/10 text-slate-400'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {list.map((w, i) => (
          <WisdomCard key={w.id} w={w} open={open === w.id} onToggle={() => setOpen(open === w.id ? null : w.id)} delay={i * 50} />
        ))}
      </div>

      <p className="text-center text-[11px] text-slate-600">General educational content — not medical advice.</p>
    </div>
  )
}

export function WisdomCard({ w, open, onToggle, delay = 0, compact = false }) {
  return (
    <button
      onClick={onToggle}
      className="anim-fade-up relative w-full overflow-hidden rounded-3xl border p-4 text-left transition"
      style={{ animationDelay: `${delay}ms`, borderColor: `${w.color}33`, background: `linear-gradient(135deg, ${w.color}17, rgba(10,14,36,0.7) 65%)` }}
    >
      <div className="flex gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-2xl" style={{ background: `${w.color}22` }}>
          {w.icon}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-bold uppercase tracking-widest" style={{ color: w.color }}>
            {compact ? 'Wisdom of the day · ' : ''}
            {w.tag}
          </div>
          <div className="font-semibold leading-snug text-white">{w.title}</div>
          {(open || compact) && <p className="mt-2 text-sm leading-relaxed text-slate-300">{w.body}</p>}
          {open && (
            <p className="mt-2 rounded-xl bg-black/25 p-2.5 text-xs text-slate-200">
              <b style={{ color: w.color }}>Try this:</b> {w.action}
            </p>
          )}
        </div>
      </div>
    </button>
  )
}
