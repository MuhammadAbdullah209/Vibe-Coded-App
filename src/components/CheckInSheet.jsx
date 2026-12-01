import { useEffect, useState } from 'react'
import { CONTENT, LEVELS } from '../data/levels'
import { Sheet } from './ui'

const MOODS = ['😣', '😕', '😐', '🙂', '😄']

export default function CheckInSheet({ open, onClose, onSubmit, level, hardLock }) {
  const [step, setStep] = useState(0)
  const [masturbated, setMasturbated] = useState(null)
  const [content, setContent] = useState(null)
  const [mood, setMood] = useState(null)
  const lvl = LEVELS[level]

  useEffect(() => {
    if (open) {
      setStep(0)
      setMasturbated(null)
      setContent(null)
      setMood(null)
    }
  }, [open])

  const submit = () => {
    onSubmit({ masturbated, content, mood })
    onClose()
  }

  return (
    <Sheet open={open} onClose={onClose} title="Nightly Check-in" accent="#6366f1">
      <div className="mb-5 flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`h-1 flex-1 rounded-full ${i <= (step === 'warn' ? 1 : step) ? 'bg-indigo-400' : 'bg-white/10'}`} />
        ))}
      </div>

      {step === 0 && (
        <div key="q1" className="anim-fade-up pb-2">
          <p className="text-xs uppercase tracking-widest text-slate-500">Question 1 of 2</p>
          <h3 className="mt-1 text-xl font-bold text-white">Did you masturbate today?</h3>
          <p className="mt-1 text-sm text-slate-400">Honest answers are what make this game work. No judgment either way.</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Choice
              active={masturbated === false}
              color="#22d3ee"
              onClick={() => {
                setMasturbated(false)
                setStep(1)
              }}
              emoji="🛡️"
              label="No"
              sub="I held the line"
            />
            <Choice
              active={masturbated === true}
              color="#f472b6"
              onClick={() => {
                setMasturbated(true)
                setStep(1)
              }}
              emoji="🔁"
              label="Yes"
              sub="I slipped today"
            />
          </div>
        </div>
      )}

      {step === 1 && (
        <div key="q2" className="anim-fade-up pb-2">
          <p className="text-xs uppercase tracking-widest text-slate-500">Question 2 of 2</p>
          <h3 className="mt-1 text-xl font-bold text-white">Highest level of content you watched?</h3>
          <p className="mt-1 text-sm text-slate-400">
            Your stage allows: <span className="font-semibold" style={{ color: lvl.color }}>{lvl.index === 0 ? 'anything (focus on no masturbation)' : `${CONTENT.find((c) => c.intensity === lvl.maxIntensity)?.label} or lower`}</span>
          </p>
          <div className="mt-4 space-y-2">
            {CONTENT.map((c) => {
              const active = content === c.id
              const allowed = level === 0 || c.intensity <= lvl.maxIntensity
              return (
                <button
                  key={c.id}
                  onClick={() => {
                    setContent(c.id)
                    setStep(hardLock && c.intensity > 0 ? 'warn' : 2)
                  }}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition active:scale-[0.98] ${
                    active ? 'bg-white/10' : 'border-white/5 bg-white/[0.03]'
                  }`}
                  style={active ? { borderColor: c.color } : undefined}
                >
                  <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: c.color, boxShadow: `0 0 10px ${c.color}` }} />
                  <div className="flex-1">
                    <div className="font-semibold text-white">{c.label}</div>
                    <div className="text-xs text-slate-400">{c.hint}</div>
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${allowed ? 'text-emerald-400' : 'text-slate-500'}`}>
                    {allowed ? (c.intensity < lvl.maxIntensity ? 'Bonus' : 'OK') : 'Above stage'}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {step === 'warn' && (
        <div key="warn" className="anim-fade-up pb-2 text-center">
          <div className="mx-auto mt-2 flex h-20 w-20 items-center justify-center rounded-full bg-red-500/15 text-5xl ring-2 ring-red-500/40">🔒</div>
          <h3 className="mt-4 font-display text-xl font-black text-red-300">Hard Lock is active</h3>
          <p className="mt-2 text-sm text-slate-300">
            You are in sealed Clean Mode. Logging <b className="text-white">{CONTENT.find((c) => c.id === content)?.label}</b> counts as a
            <b className="text-red-300"> lock breach</b> and resets your Clean Mode day count to 0.
          </p>
          <p className="mt-2 text-xs text-slate-500">Honesty still matters most — if it happened, report it. If you misclicked, go back.</p>
          <div className="mt-5 grid gap-2">
            <button onClick={() => setStep(1)} className="btn-primary rounded-2xl py-3.5 font-display font-bold tracking-wider text-white">
              GO BACK
            </button>
            <button onClick={() => setStep(2)} className="rounded-2xl border border-red-400/30 py-3.5 text-sm font-semibold text-red-200">
              It happened — report honestly
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div key="q3" className="anim-fade-up pb-2">
          <p className="text-xs uppercase tracking-widest text-slate-500">Optional</p>
          <h3 className="mt-1 text-xl font-bold text-white">How do you feel tonight?</h3>
          <div className="mt-5 flex justify-between">
            {MOODS.map((m, i) => (
              <button
                key={m}
                onClick={() => setMood(i)}
                className={`flex h-14 w-14 items-center justify-center rounded-2xl text-3xl transition ${
                  mood === i ? 'scale-110 bg-indigo-500/30 ring-2 ring-indigo-400' : 'bg-white/5'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <button
            onClick={submit}
            className="btn-primary mt-6 w-full rounded-2xl py-4 font-display font-bold tracking-wider text-white active:scale-[0.98]"
          >
            SUBMIT CHECK-IN
          </button>
          <button onClick={() => setStep(1)} className="mt-2 w-full py-2 text-sm text-slate-500">
            Back
          </button>
        </div>
      )}
    </Sheet>
  )
}

function Choice({ active, color, onClick, emoji, label, sub }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-2xl border p-5 text-center transition active:scale-95 ${active ? 'bg-white/10' : 'border-white/10 bg-white/[0.03]'}`}
      style={active ? { borderColor: color, boxShadow: `0 0 24px -8px ${color}` } : undefined}
    >
      <div className="text-4xl">{emoji}</div>
      <div className="mt-2 font-display text-xl font-black text-white">{label}</div>
      <div className="text-xs text-slate-400">{sub}</div>
    </button>
  )
}
