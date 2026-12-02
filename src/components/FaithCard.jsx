import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { FAITHS, faithById, isSecular, verseFor } from '../data/faith'
import { Sheet } from './ui'

// A scripture verse (believers) or a motivational quote (atheist / agnostic / unspecified)
export function VerseCard({ faith, verse, label, onShuffle, className = '', compact = false }) {
  const f = faithById(faith)
  const secular = isSecular(faith)
  return (
    <div
      className={`relative overflow-hidden rounded-3xl border p-5 ${className}`}
      style={{ borderColor: `${f.color}40`, background: `linear-gradient(140deg, ${f.color}1c, rgba(10,14,36,0.75) 65%)` }}
    >
      <div className="absolute -right-6 -top-8 select-none text-[110px] leading-none opacity-[0.07]">{f.icon}</div>
      <div className="relative flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-[0.25em]" style={{ color: f.color }}>
          {f.icon} {label ?? (secular ? 'Fuel for today' : 'Verse of the day')}
        </span>
        {onShuffle && (
          <button onClick={onShuffle} className="rounded-full bg-white/5 p-1.5 text-slate-400 hover:text-white" aria-label="Another verse">
            <RefreshCw size={13} />
          </button>
        )}
      </div>
      <p className={`relative mt-3 font-medium leading-relaxed text-white ${compact ? 'text-[15px]' : 'text-base'}`}>“{verse.text}”</p>
      <p className="relative mt-2 text-xs font-semibold" style={{ color: f.color }}>
        — {verse.ref}
      </p>
    </div>
  )
}

// Verse card with its own shuffle button
export function ShuffleVerse({ faith, moment, label, className }) {
  const [seed, setSeed] = useState(() => Date.now())
  return <VerseCard faith={faith} verse={verseFor(faith, moment, seed)} label={label} className={className} onShuffle={() => setSeed(Date.now() + Math.random())} />
}

export function FaithPicker({ open, value, onClose, onPick }) {
  return (
    <Sheet open={open} onClose={onClose} title="Faith & inspiration" accent="#c084fc">
      <p className="text-sm text-slate-400">Choose where your daily motivation comes from. Believers get scripture; atheists and agnostics get motivational quotes.</p>
      <div className="mt-4 grid grid-cols-2 gap-2.5 pb-3">
        {FAITHS.map((f) => {
          const active = value === f.id
          return (
            <button
              key={f.id}
              onClick={() => {
                onPick(f.id)
                onClose()
              }}
              className={`flex items-center gap-2.5 rounded-2xl border p-3 text-left ${active ? 'bg-white/10' : 'border-white/5 bg-white/[0.03]'}`}
              style={active ? { borderColor: f.color } : undefined}
            >
              <span className="text-2xl">{f.icon}</span>
              <span className="text-sm font-semibold leading-tight text-white">{f.label}</span>
            </button>
          )
        })}
      </div>
    </Sheet>
  )
}
