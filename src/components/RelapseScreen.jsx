import { useEffect, useState } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { LEVELS } from '../data/levels'
import Avatar from './Avatar'
import { VerseCard } from './FaithCard'
import { verseFor } from '../data/faith'

export const TRIGGERS = [
  { id: 'boredom', label: 'Boredom', icon: '🥱' },
  { id: 'stress', label: 'Stress', icon: '😤' },
  { id: 'loneliness', label: 'Loneliness', icon: '🌧️' },
  { id: 'tired', label: 'Tiredness', icon: '😴' },
  { id: 'late-phone', label: 'Late-night phone', icon: '📱' },
  { id: 'social', label: 'Social media', icon: '📸' },
  { id: 'alone', label: 'Alone at home', icon: '🏠' },
  { id: 'anxiety', label: 'Anxiety', icon: '😰' },
  { id: 'sadness', label: 'Sadness', icon: '😔' },
  { id: 'reward', label: '“I deserve it”', icon: '🎁' },
  { id: 'content', label: 'Content escalated', icon: '🔥' },
  { id: 'other', label: 'Something else', icon: '❔' },
]

const PLAN_BY_TRIGGER = {
  boredom: 'Schedule 2 specific activities for your free hours (walk, gym, call, hobby).',
  stress: 'Do a 10-minute decompression routine after work: walk, shower, or breathing.',
  loneliness: 'Reach out to one person today — a call, a message, or meet up.',
  tired: 'Go to bed 30 minutes earlier for the next two nights.',
  'late-phone': 'Phone charges outside the bedroom for the next 2 nights.',
  social: 'Log out of or mute the app that triggered you for 48 hours.',
  alone: 'Work or relax in a shared space when you’d otherwise be alone.',
  anxiety: 'When anxious, use the SOS breathing first — before anything else.',
  sadness: 'Write 3 lines in your journal tonight about how you feel.',
  reward: 'Pick a healthy reward for today’s effort (good food, game, movie).',
  content: 'Stay one level below your stage’s limit for 2 days to cool down.',
  other: 'Write down what happened in your journal so you can spot it next time.',
}

const BASE_PLAN = [
  'Hour 0–2: Drink water, take a shower, and get out of the room where it happened.',
  'Tonight: No screens in bed. Read, stretch, or listen to something calm.',
  'Tomorrow: 20+ minutes of exercise — even a brisk walk counts.',
  'Next 48h: Use the SOS button at the very first sign of an urge.',
]

export default function RelapseScreen({ event, level, onDone, faith }) {
  const [step, setStep] = useState(0)
  const [triggers, setTriggers] = useState([])
  const [choice, setChoice] = useState('stay')
  const [checked, setChecked] = useState([])

  useEffect(() => {
    if (event) {
      setStep(0)
      setTriggers([])
      setChoice('stay')
      setChecked([])
    }
  }, [event])

  if (!event) return null
  const cur = LEVELS[level]
  const prev = LEVELS[Math.max(level - 1, 0)]
  const plan = [...triggers.map((t) => PLAN_BY_TRIGGER[t]).filter(Boolean).slice(0, 3), ...BASE_PLAN]

  return (
    <div className="anim-fade-in fixed inset-0 z-[65] overflow-y-auto bg-[#060814] no-scrollbar">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(500px_400px_at_50%_10%,rgba(244,114,182,0.18),transparent_70%),radial-gradient(500px_400px_at_50%_100%,rgba(56,189,248,0.15),transparent_70%)]" />
      <div className="relative mx-auto flex min-h-full max-w-md flex-col px-6 pb-10 pt-[max(2rem,env(safe-area-inset-top))]">
        <div className="mb-6 flex gap-1.5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= step ? 'bg-pink-300' : 'bg-white/10'}`} />
          ))}
        </div>

        {step === 0 && (
          <div key="0" className="anim-fade-up flex flex-1 flex-col items-center text-center">
            <Avatar level={level} size={150} className="anim-float" />
            <h1 className="mt-4 font-display text-3xl font-black leading-tight text-white">
              It’s okay.
              <br />
              <span className="text-gradient">Restart with wisdom.</span>
            </h1>
            <p className="mt-4 leading-relaxed text-slate-300">
              A slip doesn’t erase the days you fought for, and it doesn’t define who you are. You checked in honestly — that’s
              exactly what someone in recovery does.
            </p>
            <p className="mt-3 text-sm text-slate-400">Take a slow breath. Let’s turn this into a lesson, not a spiral.</p>
            <VerseCard faith={faith} verse={verseFor(faith, 'mercy', event.entry?.date ?? 'x')} label="Hope after a fall" className="mt-5 w-full text-left" compact />
            {event.hardLock && (
              <p className="mt-3 rounded-2xl bg-cyan-400/10 p-3 text-xs text-cyan-200">Hard Lock was breached. Your Clean Mode day count resets, but your stage stays unless you choose otherwise.</p>
            )}
            <button onClick={() => setStep(1)} className="btn-primary mt-auto flex w-full items-center justify-center gap-2 rounded-2xl py-4 font-display font-bold tracking-wider text-white" style={{ marginTop: 40 }}>
              CONTINUE <ArrowRight size={18} />
            </button>
          </div>
        )}

        {step === 1 && (
          <div key="1" className="anim-fade-up flex flex-1 flex-col">
            <h2 className="font-display text-2xl font-black text-white">What triggered it?</h2>
            <p className="mt-1 text-sm text-slate-400">Pick everything that fits. Knowing your triggers is how you beat them.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {TRIGGERS.map((t) => {
                const on = triggers.includes(t.id)
                return (
                  <button
                    key={t.id}
                    onClick={() => setTriggers((x) => (on ? x.filter((y) => y !== t.id) : [...x, t.id]))}
                    className={`rounded-full border px-3.5 py-2 text-sm transition ${
                      on ? 'border-pink-300/60 bg-pink-400/20 text-white' : 'border-white/10 bg-white/[0.04] text-slate-300'
                    }`}
                  >
                    {t.icon} {t.label}
                  </button>
                )
              })}
            </div>
            <button onClick={() => setStep(2)} className="btn-primary mt-auto w-full rounded-2xl py-4 font-display font-bold tracking-wider text-white" style={{ marginTop: 40 }}>
              {triggers.length ? 'BUILD MY PLAN' : 'SKIP'}
            </button>
          </div>
        )}

        {step === 2 && (
          <div key="2" className="anim-fade-up flex flex-1 flex-col">
            <div className="font-display text-[10px] font-bold tracking-[0.3em] text-cyan-300">RECOVERY PLAN</div>
            <h2 className="font-display text-2xl font-black text-white">Your next 48 hours</h2>
            <p className="mt-1 text-sm text-slate-400">Small, specific moves. Tick them off as you go.</p>
            <div className="mt-5 space-y-2.5">
              {plan.map((p, i) => {
                const on = checked.includes(i)
                return (
                  <button
                    key={i}
                    onClick={() => setChecked((c) => (on ? c.filter((x) => x !== i) : [...c, i]))}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left text-sm transition ${
                      on ? 'border-emerald-400/40 bg-emerald-400/10 text-slate-300' : 'border-white/10 bg-white/[0.04] text-slate-200'
                    }`}
                  >
                    <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${on ? 'border-emerald-400 bg-emerald-400 text-emerald-950' : 'border-slate-500'}`}>
                      {on && <Check size={12} strokeWidth={3} />}
                    </span>
                    {p}
                  </button>
                )
              })}
            </div>
            <button onClick={() => setStep(3)} className="btn-primary mt-auto w-full rounded-2xl py-4 font-display font-bold tracking-wider text-white" style={{ marginTop: 32 }}>
              NEXT
            </button>
          </div>
        )}

        {step === 3 && (
          <div key="3" className="anim-fade-up flex flex-1 flex-col">
            <h2 className="font-display text-2xl font-black text-white">Choose your recovery strategy</h2>
            <p className="mt-1 text-sm text-slate-400">No full reset. You keep your badges, XP and everything you’ve learned.</p>
            <div className="mt-5 space-y-3">
              <StrategyCard
                active={choice === 'stay'}
                onClick={() => setChoice('stay')}
                color={cur.color}
                title={`Hold position · ${cur.name}`}
                text={`Stay on your current stage. Stage progress restarts at 0/${Number.isFinite(cur.daysToAdvance) ? cur.daysToAdvance : '∞'}.`}
              />
              {level > 0 && (
                <StrategyCard
                  active={choice === 'drop'}
                  onClick={() => setChoice('drop')}
                  color={prev.color}
                  badge="Strategic"
                  title={`Step back 1 level · ${prev.name}`}
                  text={`Rebuild on easier ground (${prev.short.toLowerCase()}) with 60% of that stage already complete. Good if this stage felt too hard.`}
                />
              )}
            </div>
            <button
              onClick={() => onDone({ date: event.entry.date, triggers, choice })}
              className="btn-gold mt-auto w-full rounded-2xl py-4 font-display font-black tracking-wider text-amber-950"
              style={{ marginTop: 32 }}
            >
              RESTART WITH WISDOM · +20 XP
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function StrategyCard({ active, onClick, color, title, text, badge }) {
  return (
    <button
      onClick={onClick}
      className={`w-full rounded-3xl border p-4 text-left transition ${active ? 'bg-white/10' : 'border-white/10 bg-white/[0.03]'}`}
      style={active ? { borderColor: color, boxShadow: `0 0 28px -10px ${color}` } : undefined}
    >
      <div className="flex items-center justify-between">
        <span className="font-semibold text-white">{title}</span>
        {badge && <span className="rounded-full bg-cyan-400/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-cyan-300">{badge}</span>}
      </div>
      <p className="mt-1 text-sm text-slate-400">{text}</p>
    </button>
  )
}
