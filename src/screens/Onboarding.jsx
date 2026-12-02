import { useState } from 'react'
import { ArrowRight, BookHeart, ChevronLeft, Shield, Sparkles, Swords, Trophy } from 'lucide-react'
import { LEVELS, TOTAL_LEVELS } from '../data/levels'
import { FAITHS } from '../data/faith'
import BadgeIcon from '../components/BadgeIcon'

export default function Onboarding({ onStart }) {
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [level, setLevel] = useState(0)
  const [faith, setFaith] = useState(null)

  return (
    <div className="relative z-10 mx-auto flex min-h-screen max-w-md flex-col px-5 pb-8 pt-10">
      {step > 0 && (
        <button
          onClick={() => setStep(step - 1)}
          className="mb-4 flex w-fit items-center gap-1 text-sm text-slate-400 hover:text-white"
        >
          <ChevronLeft size={16} /> Back
        </button>
      )}

      <div className="mb-6 flex gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= step ? 'bg-cyan-400' : 'bg-white/10'}`} />
        ))}
      </div>

      {step === 0 && (
        <div key="s0" className="anim-fade-up flex flex-1 flex-col">
          <div className="relative mx-auto my-6">
            <div className="light-rays opacity-60" />
            <BadgeIcon design={LEVELS[5].design} size={170} className="anim-float" />
          </div>
          <h1 className="text-center font-display text-4xl font-black tracking-wide">
            <span className="text-gradient">CONTROL</span>
            <br />
            <span className="text-white">QUEST</span>
          </h1>
          <p className="mt-4 text-center text-slate-300">
            A recovery game where every clean day is XP, every urge defeated is a win, and every level brings you closer to
            full self-control.
          </p>

          <div className="mt-8 grid gap-3">
            {[
              { icon: Swords, title: `${TOTAL_LEVELS} levels to master`, text: 'Step down to Clean Mode, then climb 6 Mastery levels.' },
              { icon: BookHeart, title: 'Faith-aware motivation', text: 'Verses from your religion — or quotes if you’re not religious.' },
              { icon: Sparkles, title: 'Daily quests & XP', text: 'Small tasks that build real discipline.' },
              { icon: Trophy, title: 'Earn rare badges', text: 'Bronze to Diamond, plus legendary streaks.' },
              { icon: Shield, title: '100% private', text: 'Everything is saved only on this device.' },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="glass flex items-center gap-3 rounded-2xl p-3.5">
                <div className="rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 p-2.5 text-cyan-300">
                  <Icon size={20} />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{title}</div>
                  <div className="text-xs text-slate-400">{text}</div>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => setStep(1)}
            className="btn-primary mt-auto flex items-center justify-center gap-2 rounded-2xl py-4 font-display font-bold tracking-wider text-white transition active:scale-[0.98]"
            style={{ marginTop: 32 }}
          >
            BEGIN THE QUEST <ArrowRight size={18} />
          </button>
        </div>
      )}

      {step === 1 && (
        <div key="s1" className="anim-fade-up flex flex-1 flex-col">
          <h2 className="font-display text-2xl font-bold text-white">Choose your hero name</h2>
          <p className="mt-2 text-sm text-slate-400">A nickname is fine. It never leaves this device.</p>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 20))}
            onKeyDown={(e) => e.key === 'Enter' && name.trim() && setStep(2)}
            placeholder="e.g. Phoenix"
            className="mt-6 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-lg text-white outline-none placeholder:text-slate-600 focus:border-cyan-400/60 focus:ring-4 focus:ring-cyan-400/10"
          />
          <div className="mt-4 flex flex-wrap gap-2">
            {['Phoenix', 'Titan', 'Ronin', 'Nova', 'Atlas'].map((n) => (
              <button
                key={n}
                onClick={() => setName(n)}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 hover:border-cyan-400/50"
              >
                {n}
              </button>
            ))}
          </div>
          <button
            disabled={!name.trim()}
            onClick={() => setStep(2)}
            className="btn-primary mt-auto flex items-center justify-center gap-2 rounded-2xl py-4 font-display font-bold tracking-wider text-white transition active:scale-[0.98] disabled:opacity-40"
            style={{ marginTop: 32 }}
          >
            CONTINUE <ArrowRight size={18} />
          </button>
        </div>
      )}

      {step === 2 && (
        <div key="s2" className="anim-fade-up flex flex-1 flex-col">
          <h2 className="font-display text-2xl font-bold text-white">What is your faith?</h2>
          <p className="mt-2 text-sm text-slate-400">
            We’ll strengthen you with verses from your own scripture. Not religious? You’ll get motivational quotes instead. You can change this anytime.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            {FAITHS.map((f) => {
              const active = faith === f.id
              return (
                <button
                  key={f.id}
                  onClick={() => setFaith(f.id)}
                  className={`flex items-center gap-2.5 rounded-2xl border p-3 text-left transition ${active ? 'bg-white/10' : 'border-white/5 bg-white/[0.03] hover:bg-white/[0.06]'}`}
                  style={active ? { borderColor: f.color, boxShadow: `0 0 22px -6px ${f.color}` } : undefined}
                >
                  <span className="text-2xl">{f.icon}</span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold leading-tight text-white">{f.label}</span>
                    <span className="block truncate text-[10px] text-slate-500">{f.source}</span>
                  </span>
                </button>
              )
            })}
          </div>
          <button
            disabled={!faith}
            onClick={() => setStep(3)}
            className="btn-primary mt-auto flex items-center justify-center gap-2 rounded-2xl py-4 font-display font-bold tracking-wider text-white transition active:scale-[0.98] disabled:opacity-40"
            style={{ marginTop: 28 }}
          >
            CONTINUE <ArrowRight size={18} />
          </button>
        </div>
      )}

      {step === 3 && (
        <div key="s3" className="anim-fade-up flex flex-1 flex-col">
          <h2 className="font-display text-2xl font-bold text-white">Where are you right now?</h2>
          <p className="mt-2 text-sm text-slate-400">
            Be honest — there’s no shame here. Picking your true starting point makes the game work for you.
          </p>
          <div className="mt-5 grid gap-2.5">
            {LEVELS.map((l) => {
              const active = level === l.index
              return (
                <button
                  key={l.key}
                  onClick={() => setLevel(l.index)}
                  className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition ${
                    active ? 'bg-white/10' : 'border-white/5 bg-white/[0.03] hover:bg-white/[0.06]'
                  }`}
                  style={active ? { borderColor: l.color, boxShadow: `0 0 24px -6px ${l.color}` } : undefined}
                >
                  <BadgeIcon design={l.design} size={48} glow={active} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-[10px] font-bold tracking-widest" style={{ color: l.color }}>
                        {l.tag}
                      </span>
                      <span className="font-semibold text-white">{l.name}</span>
                    </div>
                    <div className="truncate text-xs text-slate-400">{l.content}</div>
                  </div>
                  <div
                    className="h-5 w-5 shrink-0 rounded-full border-2"
                    style={{ borderColor: active ? l.color : '#334155', background: active ? l.color : 'transparent' }}
                  />
                </button>
              )
            })}
          </div>
          <button
            onClick={() => onStart({ name, level, faith })}
            className="btn-gold mt-6 flex items-center justify-center gap-2 rounded-2xl py-4 font-display font-bold tracking-wider text-amber-950 transition active:scale-[0.98]"
          >
            START MY JOURNEY <Sparkles size={18} />
          </button>
        </div>
      )}
    </div>
  )
}
