import { useState } from 'react'
import { Brain, Check, ChevronDown, Footprints, Sparkles } from 'lucide-react'
import { BRAIN, LEFT_BEHIND, TWO_PATHS, LEARN_SOURCES } from '../data/learn'
import { LENS, faithById } from '../data/faith'
import { ShuffleVerse, FaithPicker } from '../components/FaithCard'
import { BackHeader, ProgressBar } from '../components/ui'

const TABS = [
  { id: 'brain', label: 'The brain', icon: Brain },
  { id: 'behind', label: 'Left behind', icon: Footprints },
  { id: 'spirit', label: 'Spiritual', icon: Sparkles },
]

export default function Learn({ game, actions, onBack }) {
  const { state } = game
  const [tab, setTab] = useState('brain')
  const read = state.learnRead ?? []

  return (
    <div className="space-y-5">
      <BackHeader title="How It Works" onBack={onBack} />
      <p className="-mt-2 text-sm text-slate-400">Understand the trap and it loses its power. Each lesson you open earns +10 XP.</p>

      <div className="glass flex gap-1 rounded-2xl p-1">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold transition ${tab === id ? 'bg-white/10 text-white' : 'text-slate-500'}`}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      {tab === 'brain' && <BrainTab read={read} onRead={actions.markLearned} />}
      {tab === 'behind' && <BehindTab />}
      {tab === 'spirit' && <SpiritTab faith={state.faith} onPick={actions.setFaith} />}

      <p className="text-center text-[11px] leading-relaxed text-slate-600">{LEARN_SOURCES}</p>
    </div>
  )
}

function BrainTab({ read, onRead }) {
  const [open, setOpen] = useState(null)
  const done = BRAIN.filter((b) => read.includes(b.id)).length
  return (
    <div className="space-y-3">
      <div className="glass rounded-2xl p-4">
        <div className="mb-1.5 flex justify-between text-xs">
          <span className="font-semibold text-white">How porn hijacks the brain</span>
          <span className="text-cyan-300">{done}/{BRAIN.length} lessons</span>
        </div>
        <ProgressBar pct={(done / BRAIN.length) * 100} color="#22d3ee" color2="#a855f7" />
      </div>
      {BRAIN.map((b, i) => {
        const isOpen = open === b.id
        const isRead = read.includes(b.id)
        return (
          <button
            key={b.id}
            onClick={() => {
              setOpen(isOpen ? null : b.id)
              if (!isRead) onRead(b.id)
            }}
            className="anim-fade-up w-full overflow-hidden rounded-3xl border p-4 text-left"
            style={{ animationDelay: `${i * 40}ms`, borderColor: `${b.color}33`, background: `linear-gradient(135deg, ${b.color}14, rgba(10,14,36,0.7) 65%)` }}
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-xl" style={{ background: `${b.color}22` }}>
                {b.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[10px] font-bold uppercase tracking-widest" style={{ color: b.color }}>
                  Step {i + 1}
                </span>
                <span className="block font-semibold leading-snug text-white">{b.title}</span>
              </span>
              {isRead ? <Check size={16} className="text-emerald-400" /> : <span className="text-[10px] font-bold text-amber-300">+10</span>}
              <ChevronDown size={16} className={`text-slate-500 transition ${isOpen ? 'rotate-180' : ''}`} />
            </div>
            {isOpen && (
              <div className="anim-fade-up mt-3">
                <p className="text-sm leading-relaxed text-slate-300">{b.body}</p>
                <p className="mt-2 rounded-xl bg-black/25 p-2.5 text-xs font-semibold" style={{ color: b.color }}>
                  💡 {b.point}
                </p>
              </div>
            )}
          </button>
        )
      })}
    </div>
  )
}

function BehindTab() {
  const [mins, setMins] = useState(45)
  const yearHours = Math.round((mins * 365) / 60)
  const weeks = (yearHours / 40).toFixed(1)
  const books = Math.round(yearHours / 6)
  const fiveYears = yearHours * 5
  return (
    <div className="space-y-4">
      <div className="glass neon-border rounded-3xl p-5">
        <div className="text-[10px] font-bold uppercase tracking-widest text-amber-300">The hidden price</div>
        <h3 className="mt-1 font-display text-lg font-black text-white">How much time is it taking?</h3>
        <p className="mt-1 text-xs text-slate-400">Include searching, scrolling, watching and the time lost after.</p>
        <div className="mt-4 flex items-center gap-3">
          <input type="range" min={10} max={240} step={5} value={mins} onChange={(e) => setMins(Number(e.target.value))} className="flex-1 accent-amber-400" />
          <span className="w-20 text-right font-display text-sm font-bold text-white">{mins} min/day</span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <Big value={yearHours} label="hours / year" color="#fbbf24" />
          <Big value={weeks} label="work-weeks" color="#f97316" />
          <Big value={books} label="books unread" color="#22d3ee" />
        </div>
        <p className="mt-3 text-center text-xs text-slate-400">
          Over 5 years that’s <b className="text-white">{fiveYears.toLocaleString()} hours</b> — enough to master a skill, earn a degree or completely change your body.
        </p>
      </div>

      <div className="space-y-2.5">
        {LEFT_BEHIND.map((x, i) => (
          <div key={x.title} className="anim-fade-up glass flex gap-3 rounded-2xl p-4" style={{ animationDelay: `${i * 40}ms` }}>
            <span className="text-2xl">{x.icon}</span>
            <div>
              <div className="text-sm font-semibold" style={{ color: x.color }}>{x.title}</div>
              <p className="mt-0.5 text-sm leading-relaxed text-slate-300">{x.text}</p>
            </div>
          </div>
        ))}
      </div>

      <div>
        <h3 className="mb-2 font-display text-xs font-bold uppercase tracking-[0.2em] text-slate-400">One year from now</h3>
        <div className="grid grid-cols-2 gap-3">
          <PathCard title="If nothing changes" color="#ef4444" items={TWO_PATHS.stuck} icon="⛓️" />
          <PathCard title="If you win this" color="#4ade80" items={TWO_PATHS.free} icon="🏔️" />
        </div>
        <p className="mt-3 text-center text-sm font-semibold text-white">Other people aren’t smarter — they’re just not paying this price. You can stop paying it today.</p>
      </div>
    </div>
  )
}

function SpiritTab({ faith, onPick }) {
  const [picker, setPicker] = useState(false)
  const f = faithById(faith)
  const lens = LENS[f.id] ?? LENS.none
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
        <span className="text-sm text-slate-300">
          {f.icon} {faith ? f.label : 'No faith selected'}
        </span>
        <button onClick={() => setPicker(true)} className="text-xs font-semibold text-cyan-300">
          Change
        </button>
      </div>

      <div className="rounded-3xl border p-5" style={{ borderColor: `${f.color}40`, background: `linear-gradient(150deg, ${f.color}18, rgba(10,14,36,0.7) 60%)` }}>
        <div className="text-[10px] font-bold uppercase tracking-widest" style={{ color: f.color }}>
          How it holds you back — spiritually
        </div>
        <h3 className="mt-1 font-display text-xl font-black text-white">{lens.title}</h3>
        <div className="mt-3 space-y-3">
          {lens.body.map((p, i) => (
            <p key={i} className="text-sm leading-relaxed text-slate-300">{p}</p>
          ))}
        </div>
      </div>

      <ShuffleVerse faith={f.id} moment="guard" label={f.kind === 'secular' ? 'Words to live by' : 'From your scripture'} />
      <ShuffleVerse faith={f.id} moment="mercy" label="If you have fallen" />

      <FaithPicker open={picker} value={faith} onClose={() => setPicker(false)} onPick={onPick} />
    </div>
  )
}

function Big({ value, label, color }) {
  return (
    <div className="rounded-2xl bg-white/5 p-2.5">
      <div className="font-display text-xl font-black" style={{ color }}>{value}</div>
      <div className="text-[9px] uppercase tracking-wider text-slate-500">{label}</div>
    </div>
  )
}

function PathCard({ title, color, items, icon }) {
  return (
    <div className="rounded-2xl border p-3" style={{ borderColor: `${color}40`, background: `${color}0f` }}>
      <div className="text-2xl">{icon}</div>
      <div className="mt-1 text-xs font-bold" style={{ color }}>{title}</div>
      <ul className="mt-2 space-y-1.5">
        {items.map((x) => (
          <li key={x} className="text-[11px] leading-snug text-slate-300">• {x}</li>
        ))}
      </ul>
    </div>
  )
}
