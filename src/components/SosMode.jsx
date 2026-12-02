import { useEffect, useRef, useState } from 'react'
import { Check, MessageSquare, Phone, Volume2, VolumeX, X, Lock } from 'lucide-react'
import { sfx, speak, stopSpeaking } from '../game/sound'
import { PRACTICE, faithById, isSecular, verseFor } from '../data/faith'
import { VerseCard } from './FaithCard'

const BREATH_SECONDS = 60
const PHASES = [
  { label: 'Breathe in', scale: 1 },
  { label: 'Hold', scale: 1 },
  { label: 'Breathe out', scale: 0.55 },
  { label: 'Hold', scale: 0.55 },
]

const CHALLENGES = [
  { id: 'pushups', icon: '💪', title: '10 Push-ups', reps: 10, text: 'Drop and burn the energy.' },
  { id: 'squats', icon: '🦵', title: '20 Squats', reps: 20, text: 'Blood out of your head, into your legs.' },
  { id: 'face', icon: '💧', title: 'Cold water face wash', reps: 0, text: 'Splash cold water 3 times. It resets your nervous system.' },
  { id: 'jacks', icon: '🤸', title: '30 Jumping jacks', reps: 30, text: 'Get your heart rate up — the urge can’t keep up.' },
  { id: 'leave', icon: '🚪', title: 'Leave the room', reps: 0, text: 'Go where other people are, or step outside. Change the scene.' },
  { id: 'ground', icon: '🖐️', title: '5-4-3-2-1 grounding', reps: 0, text: 'Name 5 things you see, 4 you hear, 3 you feel, 2 you smell, 1 you taste.' },
]

const TAPE = [
  { q: 'If you give in, in 20 minutes you’ll feel…', a: 'Empty, tired, guilty. Streak gone. The same urge back tomorrow — stronger.', color: '#ef4444' },
  { q: 'If you win, in 20 minutes you’ll feel…', a: 'Proud, clear-headed, in control. +30 XP and your brain one step rewired.', color: '#4ade80' },
]

// Schulte grid: tap 1→16 in order. Pulls the brain into focused attention.
function FocusGrid({ onWin, soundOn }) {
  const [nums, setNums] = useState(() => [...Array(16)].map((_, i) => i + 1).sort(() => Math.random() - 0.5))
  const [next, setNext] = useState(1)
  const [start, setStart] = useState(null)
  const [time, setTime] = useState(null)
  const [miss, setMiss] = useState(null)
  const tap = (n) => {
    if (time !== null) return
    if (n !== next) {
      setMiss(n)
      setTimeout(() => setMiss(null), 250)
      return
    }
    if (soundOn) sfx.tick()
    if (n === 1) setStart(Date.now())
    if (n === 16) {
      const t = ((Date.now() - (start ?? Date.now())) / 1000).toFixed(1)
      setTime(t)
      onWin()
    }
    setNext(n + 1)
  }
  const reset = () => {
    setNums([...nums].sort(() => Math.random() - 0.5))
    setNext(1)
    setStart(null)
    setTime(null)
  }
  return (
    <div className="rounded-3xl border border-cyan-400/25 bg-cyan-400/[0.05] p-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-semibold text-white">🧩 Focus Grid</div>
          <div className="text-xs text-slate-400">Tap 1 → 16 in order, as fast as you can.</div>
        </div>
        <span className="font-display text-sm font-bold text-cyan-300">{time ? `${time}s` : `Find ${next}`}</span>
      </div>
      <div className="mt-3 grid grid-cols-4 gap-1.5">
        {nums.map((n) => (
          <button
            key={n}
            onClick={() => tap(n)}
            className={`aspect-square rounded-xl font-display text-lg font-black transition active:scale-90 ${
              n < next ? 'bg-emerald-400/15 text-emerald-300/40' : miss === n ? 'bg-red-500/40 text-white' : 'bg-white/10 text-white'
            }`}
          >
            {n}
          </button>
        ))}
      </div>
      {time && (
        <button onClick={reset} className="mt-3 w-full rounded-xl bg-white/10 py-2 text-xs font-semibold text-slate-200">
          Done in {time}s — play again to beat it
        </button>
      )}
    </div>
  )
}

const LINES = [
  'This feeling is temporary. It will pass whether you act on it or not.',
  'You are stronger than a five-minute impulse.',
  'Every urge you ride out makes the next one weaker.',
  'Your future self is counting on this exact moment.',
  'You didn’t come this far to only come this far.',
  'Stand up. Change the room. Change the moment.',
]

export default function SosMode({ open, onClose, onResult, reasons = [], partner, hardLock, streak, soundOn, faith }) {
  const [phase, setPhase] = useState('rate')
  const [before, setBefore] = useState(null)
  const [after, setAfter] = useState(null)
  const [seed, setSeed] = useState(0)
  const [tick, setTick] = useState(0)
  const [reps, setReps] = useState({})
  const [done, setDone] = useState([])
  const [line, setLine] = useState(0)
  const [speaking, setSpeaking] = useState(false)
  const [result, setResult] = useState(null)
  const scrollRef = useRef(null)

  useEffect(() => {
    if (!open) return
    setPhase('rate')
    setBefore(null)
    setAfter(null)
    setSeed(Date.now())
    setTick(0)
    setReps({})
    setDone([])
    setResult(null)
    setLine(Math.floor(Math.random() * LINES.length))
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
      stopSpeaking()
    }
  }, [open])

  useEffect(() => {
    if (!open || phase !== 'breathe') return
    const t = setInterval(() => setTick((x) => x + 1), 1000)
    return () => clearInterval(t)
  }, [open, phase])

  useEffect(() => {
    if (phase === 'breathe' && tick >= BREATH_SECONDS) setPhase('challenge')
    if (phase === 'breathe' && soundOn && tick % 16 === 0 && tick < BREATH_SECONDS) sfx.breathIn()
    if (phase === 'breathe' && soundOn && tick % 16 === 8 && tick < BREATH_SECONDS) sfx.breathOut()
  }, [tick, phase, soundOn])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
    if (phase !== 'motivation') stopSpeaking()
  }, [phase])

  useEffect(() => {
    if (phase !== 'motivation') return
    const t = setInterval(() => setLine((l) => (l + 1) % LINES.length), 5000)
    return () => clearInterval(t)
  }, [phase])

  if (!open) return null

  const breathPhase = PHASES[Math.floor(tick / 4) % 4]
  const count = 4 - (tick % 4)
  const pct = Math.min(tick / BREATH_SECONDS, 1)
  const steps = ['rate', 'breathe', 'challenge', 'motivation', 'result']
  const f = faithById(faith)
  const verse = verseFor(faith, 'urge', seed)
  const stepIdx = steps.indexOf(phase)

  const toggleSpeak = () => {
    if (speaking) {
      stopSpeaking()
      setSpeaking(false)
      return
    }
    const script = [
      'Listen. This urge is a wave, and you are going to ride it out.',
      ...LINES.slice(0, 3),
      ...(reasons.length ? ['Remember why you started.', ...reasons] : []),
      ...(verse ? [isSecular(faith) ? 'Remember these words.' : 'Remember the words of your faith.', verse.text] : []),
      'Take one more slow breath. You are in control.',
    ].join(' ')
    if (speak(script)) setSpeaking(true)
  }

  const answer = (won) => {
    setResult(won ? 'won' : 'lost')
    onResult(won, { before, after })
    stopSpeaking()
    if (soundOn) (won ? sfx.success : sfx.soft)()
  }

  return (
    <div className="anim-fade-in fixed inset-0 z-50 flex flex-col bg-[#05060f]">
      {/* backdrop glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(600px_400px_at_50%_20%,rgba(236,72,153,0.25),transparent_70%),radial-gradient(600px_500px_at_50%_100%,rgba(99,102,241,0.25),transparent_70%)]" />

      <div className="relative z-10 mx-auto flex w-full max-w-md items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))]">
        <div>
          <div className="font-display text-[10px] font-bold tracking-[0.35em] text-pink-400">EMERGENCY MODE</div>
          <div className="font-display text-lg font-black text-white">Urge SOS</div>
        </div>
        <button onClick={onClose} className="rounded-full bg-white/5 p-2.5 text-slate-400 hover:text-white" aria-label="Close SOS">
          <X size={20} />
        </button>
      </div>

      {!result && (
        <div className="relative z-10 mx-auto mt-3 flex w-full max-w-md gap-1.5 px-5">
          {steps.map((s, i) => (
            <div key={s} className={`h-1 flex-1 rounded-full transition-colors ${i <= stepIdx ? 'bg-pink-400' : 'bg-white/10'}`} />
          ))}
        </div>
      )}

      <div ref={scrollRef} className="relative z-10 mx-auto w-full max-w-md flex-1 overflow-y-auto px-5 pb-8 pt-4 no-scrollbar">
        {hardLock && !result && (
          <div className="mb-4 flex items-center gap-2 rounded-2xl border border-cyan-400/30 bg-cyan-400/10 p-3 text-xs text-cyan-100">
            <Lock size={16} className="shrink-0 text-cyan-300" />
            Hard Lock is active. You have protected a {streak}-day streak — don’t trade it for a few minutes.
          </div>
        )}

        {/* ---------- 0. Rate the urge ---------- */}
        {!result && phase === 'rate' && (
          <div key="r0" className="anim-fade-up flex flex-col items-center text-center">
            <div className="mt-4 text-6xl">🌊</div>
            <h2 className="mt-3 font-display text-2xl font-black text-white">How strong is the urge?</h2>
            <p className="mt-1 text-sm text-slate-400">Rate it honestly. At the end we’ll measure it again — watch it shrink.</p>
            <UrgeScale value={before} onPick={(n) => { setBefore(n); if (soundOn) sfx.tick() }} />
            <button
              disabled={!before}
              onClick={() => setPhase('breathe')}
              className="btn-primary mt-6 w-full rounded-2xl py-4 font-display font-bold tracking-wider text-white disabled:opacity-40"
            >
              START THE RESET
            </button>
            <p className="mt-4 text-xs text-slate-500">An urge is a wave. It peaks and falls within ~15–20 minutes if you don’t feed it.</p>
          </div>
        )}

        {/* ---------- 1. Breathing ---------- */}
        {!result && phase === 'breathe' && (
          <div key="b" className="anim-fade-up flex flex-col items-center text-center">
            <h2 className="font-display text-xl font-black text-white">60-second reset</h2>
            <p className="mt-1 text-sm text-slate-400">Follow the orb. Slow breathing calms the urge at its source.</p>
            <div className="relative my-8 flex h-72 w-72 items-center justify-center">
              <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="47" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
                <circle
                  cx="50" cy="50" r="47" fill="none" stroke="url(#sosRing)" strokeWidth="2.5" strokeLinecap="round"
                  strokeDasharray={`${pct * 295.3} 295.3`} className="transition-[stroke-dasharray] duration-1000 ease-linear"
                />
                <defs>
                  <linearGradient id="sosRing" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#ec4899" />
                    <stop offset="1" stopColor="#22d3ee" />
                  </linearGradient>
                </defs>
              </svg>
              <div
                className="absolute h-52 w-52 rounded-full transition-transform duration-[4000ms] ease-in-out"
                style={{
                  transform: `scale(${breathPhase.scale})`,
                  background: 'radial-gradient(circle at 35% 30%, #a5f3fc, #6366f1 50%, #581c87 85%)',
                  boxShadow: '0 0 80px 20px rgba(99,102,241,0.45)',
                }}
              />
              <div
                className="absolute h-60 w-60 rounded-full border border-cyan-200/20 transition-transform duration-[4000ms] ease-in-out"
                style={{ transform: `scale(${breathPhase.scale + 0.1})` }}
              />
              <div className="relative">
                <div className="font-display text-lg font-bold text-white drop-shadow">{breathPhase.label}</div>
                <div className="font-display text-5xl font-black text-white drop-shadow">{count}</div>
              </div>
            </div>
            <div className="font-display text-sm text-slate-400">
              {BREATH_SECONDS - Math.min(tick, BREATH_SECONDS)}s remaining
            </div>
            <button onClick={() => setPhase('challenge')} className="mt-6 text-sm text-slate-500 underline-offset-4 hover:text-slate-300 hover:underline">
              Skip to challenges
            </button>
          </div>
        )}

        {/* ---------- 2. Physical challenges ---------- */}
        {!result && phase === 'challenge' && (
          <div key="c" className="anim-fade-up">
            <h2 className="font-display text-xl font-black text-white">Quick physical challenge</h2>
            <p className="mt-1 text-sm text-slate-400">Move your body — it changes your brain state in under 2 minutes. Do at least one.</p>
            <div className="mt-5 space-y-3">
              {CHALLENGES.map((c) => {
                const isDone = done.includes(c.id)
                const r = reps[c.id] ?? 0
                return (
                  <div
                    key={c.id}
                    className={`rounded-3xl border p-4 transition ${isDone ? 'border-emerald-400/40 bg-emerald-400/10' : 'border-white/10 bg-white/[0.04]'}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-4xl">{c.icon}</div>
                      <div className="flex-1">
                        <div className="font-semibold text-white">{c.title}</div>
                        <div className="text-xs text-slate-400">{c.text}</div>
                      </div>
                      {isDone && <Check className="text-emerald-400" />}
                    </div>
                    {!isDone && (
                      <div className="mt-3 flex gap-2">
                        {c.reps > 0 && (
                          <button
                            onClick={() => {
                              const n = r + 1
                              setReps((x) => ({ ...x, [c.id]: n }))
                              if (soundOn) sfx.tick()
                              if (n >= c.reps) setDone((d) => [...d, c.id])
                            }}
                            className="flex-1 rounded-2xl bg-white/10 py-3 font-display font-bold text-white active:scale-95"
                          >
                            TAP EACH REP · {r}/{c.reps}
                          </button>
                        )}
                        <button
                          onClick={() => setDone((d) => [...d, c.id])}
                          className={`rounded-2xl bg-emerald-500/20 px-4 py-3 text-sm font-semibold text-emerald-200 ${c.reps === 0 ? 'flex-1' : ''}`}
                        >
                          Done
                        </button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
            <div className="mt-5">
              <FocusGrid soundOn={soundOn} onWin={() => setDone((d) => (d.includes('grid') ? d : [...d, 'grid']))} />
            </div>
            <button
              onClick={() => setPhase('motivation')}
              className="btn-primary mt-6 w-full rounded-2xl py-4 font-display font-bold tracking-wider text-white disabled:opacity-40"
            >
              {done.length ? 'NEXT' : 'SKIP FOR NOW'}
            </button>
          </div>
        )}

        {/* ---------- 3. Motivation + partner ---------- */}
        {!result && phase === 'motivation' && (
          <div key="m" className="anim-fade-up">
            <div className="glass neon-border relative overflow-hidden rounded-3xl p-6 text-center">
              <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-amber-300">Remember</div>
              <p key={line} className="anim-fade-up mt-3 min-h-[72px] font-display text-lg font-bold leading-snug text-white">
                “{LINES[line]}”
              </p>
              <button
                onClick={toggleSpeak}
                className="mx-auto mt-4 flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15"
              >
                {speaking ? <VolumeX size={16} /> : <Volume2 size={16} />}
                {speaking ? 'Stop audio' : 'Play motivational audio'}
              </button>
            </div>

            {verse && (
              <div className="mt-4">
                <VerseCard faith={faith} verse={verse} label={isSecular(faith) ? 'Words for this moment' : `${f.label} · for this moment`} onShuffle={() => setSeed(Date.now())} />
                <div className="mt-2 rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-xs leading-relaxed text-slate-300">
                  <b className="text-white">Do this now:</b> {PRACTICE[f.id] ?? PRACTICE.none}
                </div>
              </div>
            )}

            <div className="mt-4 grid gap-2">
              <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Play the tape forward</div>
              {TAPE.map((t) => (
                <div key={t.q} className="rounded-2xl border p-3" style={{ borderColor: `${t.color}40`, background: `${t.color}0d` }}>
                  <div className="text-xs text-slate-400">{t.q}</div>
                  <div className="mt-0.5 text-sm font-semibold" style={{ color: t.color }}>{t.a}</div>
                </div>
              ))}
            </div>

            {reasons.length > 0 && (
              <div className="mt-4 rounded-3xl border border-amber-300/20 bg-amber-300/5 p-4 text-sm text-amber-100">
                <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-amber-300">Why you started</div>
                {reasons.map((r) => (
                  <div key={r} className="py-0.5">• {r}</div>
                ))}
              </div>
            )}

            <div className="mt-4 rounded-3xl border border-white/10 bg-white/[0.04] p-4">
              <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Accountability partner</div>
              {partner?.phone ? (
                <>
                  <p className="mt-1 text-sm text-slate-300">Reaching out is a power move. {partner.name || 'Your partner'} has your back.</p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <a href={`tel:${partner.phone}`} className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500/20 py-3 text-sm font-semibold text-emerald-200">
                      <Phone size={16} /> Call
                    </a>
                    <a
                      href={`sms:${partner.phone}?body=${encodeURIComponent('Hey, I’m fighting an urge right now. Can you talk for a minute?')}`}
                      className="flex items-center justify-center gap-2 rounded-2xl bg-sky-500/20 py-3 text-sm font-semibold text-sky-200"
                    >
                      <MessageSquare size={16} /> Text
                    </a>
                  </div>
                </>
              ) : (
                <p className="mt-1 text-sm text-slate-400">Optional: add a trusted friend in <b className="text-slate-200">Me → Settings</b> to call them from here.</p>
              )}
            </div>

            <button onClick={() => setPhase('result')} className="btn-primary mt-6 w-full rounded-2xl py-4 font-display font-bold tracking-wider text-white">
              I’M READY
            </button>
          </div>
        )}

        {/* ---------- 4. Ask ---------- */}
        {!result && phase === 'result' && (
          <div key="r" className="anim-fade-up flex flex-col items-center pt-10 text-center">
            <div className="text-6xl">⚔️</div>
            <h2 className="mt-4 font-display text-xl font-black text-white">How strong is it now?</h2>
            <UrgeScale value={after} onPick={(n) => { setAfter(n); if (soundOn) sfx.tick() }} />
            {before && after && (
              <p className="mt-3 text-sm font-semibold" style={{ color: after < before ? '#4ade80' : '#fbbf24' }}>
                {after < before ? `Urge dropped ${before} → ${after}. The wave is breaking. 🌊` : `Still ${after}/10 — that’s okay. Keep moving; it will fall.`}
              </p>
            )}
            <h2 className="mt-6 font-display text-2xl font-black text-white">Did you successfully control the urge?</h2>
            <p className="mt-2 text-sm text-slate-400">Be honest. Both answers help you learn your patterns.</p>
            <button onClick={() => answer(true)} className="btn-gold mt-8 w-full rounded-2xl py-4 font-display font-black tracking-wider text-amber-950">
              YES — I CONTROLLED IT
            </button>
            <button onClick={() => answer(false)} className="mt-3 w-full rounded-2xl border border-white/10 py-4 text-sm font-semibold text-slate-300">
              Not this time
            </button>
          </div>
        )}

        {result && (
          <div className="anim-pop flex flex-col items-center pt-14 text-center">
            <div className="text-7xl">{result === 'won' ? '🏆' : '🫂'}</div>
            <h2 className="mt-4 font-display text-3xl font-black text-white">{result === 'won' ? 'URGE DEFEATED!' : 'It’s okay.'}</h2>
            <p className="mt-3 text-slate-300">
              {result === 'won'
                ? `+30 XP.${before && after && after < before ? ` Urge cut from ${before} to ${after}.` : ''} Every urge you beat trains your brain to need it less.`
                : 'One moment doesn’t define you. Log it honestly tonight — you’ll get a recovery plan, not a lecture.'}
            </p>
            <button onClick={onClose} className="btn-primary mt-8 w-full rounded-2xl py-4 font-display font-bold tracking-wider text-white">
              BACK TO THE QUEST
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function UrgeScale({ value, onPick }) {
  return (
    <div className="mt-5 grid w-full grid-cols-5 gap-2">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => {
        const hue = 160 - n * 16
        const active = value === n
        return (
          <button
            key={n}
            onClick={() => onPick(n)}
            className={`rounded-2xl py-3 font-display text-lg font-black transition active:scale-90 ${active ? 'text-white' : 'text-slate-300'}`}
            style={{ background: active ? `hsl(${hue} 80% 45%)` : `hsl(${hue} 70% 50% / 0.12)`, boxShadow: active ? `0 0 18px hsl(${hue} 80% 50% / 0.6)` : undefined }}
          >
            {n}
          </button>
        )
      })}
    </div>
  )
}
