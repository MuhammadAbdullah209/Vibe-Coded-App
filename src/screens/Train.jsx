import { useState } from 'react'
import { ChevronDown, Dumbbell, Flame, Mountain, Target } from 'lucide-react'
import {
  CAMPS, CLIMB, EXERCISE_GOAL, EXERCISE_TYPES, KEGEL_BENEFITS, KEGEL_GOAL, KEGEL_GUIDE, MOVES, SUMMIT, exerciseType, kegelLevel, planSeconds, setSeconds,
} from '../game/training'
import GuidedSession from '../components/GuidedSession'
import { BADGES, RARITY } from '../data/badges'
import BadgeIcon from '../components/BadgeIcon'
import KegelSession from '../components/KegelSession'
import { ProgressBar } from '../components/ui'

export default function Train({ game, actions }) {
  const { state, training } = game
  const [session, setSession] = useState(false)
  const [moveId, setMoveId] = useState(null)
  const move = MOVES.find((m) => m.id === moveId)
  const lvl = kegelLevel(training.totalSets)
  const movesToday = MOVES.filter((m) => training.moves[m.id].today > 0).length

  return (
    <div className="space-y-5">
      <div className="anim-fade-up">
        <h1 className="font-display text-2xl font-black text-white">Train</h1>
        <p className="mt-1 text-sm text-slate-400">Discipline of the body builds discipline of the mind. Train daily and climb the mountain.</p>
      </div>

      <ConsistencyMountain m={training.mountain} kegelDone={training.kegelToday >= KEGEL_GOAL} exerciseDone={training.exerciseToday >= EXERCISE_GOAL} movesToday={movesToday} />

      <PelvicCard training={training} lvl={lvl} onStart={() => setSession(true)} />

      <MovesCard training={training} onStart={setMoveId} />

      <ExerciseCard training={training} onLog={actions.logExercise} />

      <TrainingBadges state={state} />

      <KegelSession
        open={session}
        level={lvl}
        setNumber={training.kegelToday + 1}
        soundOn={state.sound}
        onComplete={actions.logKegelSet}
        onClose={() => setSession(false)}
      />

      {move && (
        <GuidedSession
          open={!!move}
          plan={move.plan()}
          kicker={`PELVIC MOVES · ${move.icon}`}
          title={move.name}
          doneTitle={`${move.name} done!`}
          doneText={`+20 XP and +${CLIMB.move} m on the mountain. Your ${move.name} streak is safe today. 🔥`}
          soundOn={state.sound}
          onComplete={() => actions.logMove(move.id)}
          onClose={() => setMoveId(null)}
        />
      )}
    </div>
  )
}

// ---------------- Consistency Mountain ----------------
const TRAIL = [
  [36, 246], [150, 232], [88, 204], [206, 182], [124, 150], [222, 124], [150, 96], [206, 68], [180, 32],
]
const segLen = TRAIL.slice(1).map((p, i) => Math.hypot(p[0] - TRAIL[i][0], p[1] - TRAIL[i][1]))
const TOTAL = segLen.reduce((a, b) => a + b, 0)

// point on the trail at fraction f (0 = base, 1 = summit) + the trail walked so far
function along(f) {
  let dist = Math.max(0, Math.min(1, f)) * TOTAL
  const walked = [TRAIL[0]]
  for (let i = 0; i < segLen.length; i++) {
    if (dist <= segLen[i]) {
      const k = segLen[i] ? dist / segLen[i] : 0
      const p = [TRAIL[i][0] + (TRAIL[i + 1][0] - TRAIL[i][0]) * k, TRAIL[i][1] + (TRAIL[i + 1][1] - TRAIL[i][1]) * k]
      walked.push(p)
      return { p, walked }
    }
    dist -= segLen[i]
    walked.push(TRAIL[i + 1])
  }
  return { p: TRAIL[TRAIL.length - 1], walked }
}
const pts = (a) => a.map((p) => p.join(',')).join(' ')

function ConsistencyMountain({ m, kegelDone, exerciseDone, movesToday }) {
  const me = along(m.alt / SUMMIT)
  const best = along(m.best / SUMMIT)
  const todayGain = (kegelDone ? CLIMB.kegel : 0) + (exerciseDone ? CLIMB.exercise : 0) + (kegelDone && exerciseDone ? CLIMB.both : 0) + movesToday * CLIMB.move

  return (
    <div className="glass neon-border anim-fade-up overflow-hidden rounded-3xl">
      <div className="flex items-center justify-between gap-3 px-5 pt-4">
        <h3 className="flex items-center gap-2 whitespace-nowrap font-display text-xs font-bold uppercase tracking-[0.1em] text-slate-400">
          <Mountain size={14} className="text-sky-300" /> Consistency Mountain
        </h3>
        <span className="whitespace-nowrap font-display text-sm font-black text-white">{m.alt.toLocaleString()} m</span>
      </div>

      <svg viewBox="0 0 360 260" className="mt-1 w-full">
        <defs>
          <linearGradient id="cm-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0b1440" />
            <stop offset="1" stopColor="#1e1b4b" />
          </linearGradient>
          <linearGradient id="cm-rock" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#64748b" />
            <stop offset="1" stopColor="#1e293b" />
          </linearGradient>
          <linearGradient id="cm-trail" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#4ade80" />
            <stop offset="1" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        <rect width="360" height="260" fill="url(#cm-sky)" />
        {[[30, 30], [80, 18], [300, 26], [330, 60], [260, 14], [50, 70]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="1.2" fill="#fff" opacity="0.6" />
        ))}
        <polygon points="0,260 70,130 120,170 170,90 230,150 290,100 360,180 360,260" fill="#1e293b" opacity="0.7" />
        <polygon points="0,260 60,220 180,22 300,220 360,260" fill="url(#cm-rock)" />
        <polygon points="180,22 158,58 170,54 180,66 192,52 202,58" fill="#f8fafc" opacity="0.9" />
        {/* full trail */}
        <polyline points={pts(TRAIL)} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="2.5" strokeDasharray="4 5" strokeLinecap="round" />
        {/* best-ever reach */}
        <polyline points={pts(best.walked)} fill="none" stroke="rgba(251,191,36,0.35)" strokeWidth="3" strokeLinecap="round" />
        {/* current climb */}
        <polyline points={pts(me.walked)} fill="none" stroke="url(#cm-trail)" strokeWidth="3.5" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 4px #22d3ee)' }} />
        {/* camps */}
        {CAMPS.map((c) => {
          const { p } = along(c.alt / SUMMIT)
          const reached = m.best >= c.alt
          return (
            <g key={c.id}>
              <circle cx={p[0]} cy={p[1]} r="4" fill={reached ? '#fbbf24' : '#334155'} stroke="#0f172a" strokeWidth="1.5" />
              <text
                x={p[0] < 60 ? p[0] - 6 : p[0] + (p[0] > 180 ? 8 : -8)}
                y={p[0] < 60 ? p[1] - 9 : p[1] + 3}
                fontSize="8.5"
                fontWeight="700"
                fill={reached ? '#fde68a' : '#64748b'}
                textAnchor={p[0] < 60 || p[0] > 180 ? 'start' : 'end'}
              >
                {c.name}
              </text>
            </g>
          )
        })}
        {/* climber */}
        <circle cx={me.p[0]} cy={me.p[1]} r="11" fill="#22d3ee" opacity="0.25">
          <animate attributeName="r" values="9;14;9" dur="2s" repeatCount="indefinite" />
        </circle>
        <text x={me.p[0]} y={me.p[1] + 5} fontSize="15" textAnchor="middle">🧗</text>
      </svg>

      <div className="space-y-3 px-5 pb-5 pt-2">
        <div>
          <div className="mb-1.5 flex justify-between text-xs">
            <span className="text-slate-400">
              {m.camp.icon} <span className="font-semibold text-white">{m.camp.name}</span>
            </span>
            <span className="text-sky-300">{m.next ? `${(m.next.alt - m.alt).toLocaleString()} m to ${m.next.name}` : 'Summit! 🏔️'}</span>
          </div>
          <ProgressBar pct={m.pct} color="#4ade80" color2="#22d3ee" />
        </div>
        <div className="grid grid-cols-4 gap-1.5 text-center text-[10px]">
          <ClimbPill on={kegelDone} label="Kegels" value={`+${CLIMB.kegel}`} />
          <ClimbPill on={exerciseDone} label="Exercise" value={`+${CLIMB.exercise}`} />
          <ClimbPill on={kegelDone && exerciseDone} label="Both bonus" value={`+${CLIMB.both}`} />
          <ClimbPill on={movesToday > 0} label={`Moves ${movesToday}/3`} value={`+${CLIMB.move * 3}`} />
        </div>
        <p className="text-center text-[11px] text-slate-500">
          {todayGain > 0 ? `Today: +${todayGain} m climbed. ` : ''}A day with neither costs −{CLIMB.miss} m. Best ever: {m.best.toLocaleString()} m.
        </p>
      </div>
    </div>
  )
}

function ClimbPill({ on, label, value }) {
  return (
    <div className={`rounded-xl border p-2 ${on ? 'border-emerald-400/40 bg-emerald-400/10' : 'border-white/5 bg-white/[0.03]'}`}>
      <div className={`font-display font-bold ${on ? 'text-emerald-300' : 'text-slate-500'}`}>{on ? '✓ ' : ''}{value}</div>
      <div className="text-slate-500">{label}</div>
    </div>
  )
}

// ---------------- Pelvic floor ----------------
function PelvicCard({ training, lvl, onStart }) {
  const [guide, setGuide] = useState(false)
  const sets = training.kegelToday
  const goalDone = sets >= KEGEL_GOAL
  const mins = Math.ceil(setSeconds(lvl) / 60)

  return (
    <div className="glass anim-fade-up relative overflow-hidden rounded-3xl p-5">
      <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-cyan-500/20 blur-3xl" />
      <div className="relative flex items-start justify-between">
        <div>
          <h3 className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
            <Target size={14} className="text-cyan-300" /> Pelvic Floor
          </h3>
          <div className="mt-1 text-sm text-slate-300">
            Level {lvl.level} · <span className="font-semibold" style={{ color: lvl.color }}>{lvl.name}</span>
          </div>
        </div>
        <Streak value={training.kegelStreak} best={training.kegelBest} color="#22d3ee" />
      </div>

      <div className="relative mt-4 flex items-center gap-2">
        {Array.from({ length: KEGEL_GOAL }, (_, i) => (
          <div
            key={i}
            className={`flex h-11 flex-1 items-center justify-center rounded-xl font-display text-sm font-bold ${i < sets ? 'bg-cyan-400/20 text-cyan-200' : 'bg-white/5 text-slate-600'}`}
          >
            {i < sets ? '✓' : `Set ${i + 1}`}
          </div>
        ))}
      </div>

      <button
        onClick={onStart}
        className={`relative mt-3 w-full rounded-2xl py-3.5 font-display text-sm font-black tracking-wider ${goalDone ? 'border border-cyan-400/30 text-cyan-200' : 'btn-primary text-white'}`}
      >
        {goalDone ? `EXTRA SET · ~${mins} MIN` : `START SET ${sets + 1} OF ${KEGEL_GOAL} · ~${mins} MIN`}
      </button>

      <div className="relative mt-3 text-[11px] text-slate-500">
        Routine: {lvl.reps} × {lvl.hold}s squeeze / {lvl.relax}s relax{lvl.flicks ? ` + ${lvl.flicks} quick flicks` : ''}.
        {lvl.next ? ` ${lvl.toNext} more set${lvl.toNext === 1 ? '' : 's'} to unlock Level ${lvl.next.level} (${lvl.next.name}).` : ' Max level.'}
      </div>

      <button onClick={() => setGuide(!guide)} className="relative mt-3 flex w-full items-center justify-between rounded-xl bg-white/5 px-3 py-2.5 text-xs font-semibold text-slate-300">
        How to do it correctly <ChevronDown size={14} className={`transition ${guide ? 'rotate-180' : ''}`} />
      </button>
      {guide && (
        <div className="anim-fade-up relative mt-2 space-y-2">
          {KEGEL_GUIDE.map((g, i) => (
            <div key={g.title} className="flex gap-2.5 rounded-xl bg-black/20 p-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-400/20 text-[10px] font-bold text-cyan-200">{i + 1}</span>
              <div>
                <div className="text-xs font-semibold text-white">{g.title}</div>
                <div className="text-xs leading-relaxed text-slate-400">{g.text}</div>
              </div>
            </div>
          ))}
          <p className="rounded-xl border border-white/5 p-3 text-[11px] leading-relaxed text-slate-500">{KEGEL_BENEFITS}</p>
        </div>
      )}
    </div>
  )
}

// ---------------- Pelvic moves: squats, toe taps, butterfly ----------------
function MovesCard({ training, onStart }) {
  const [open, setOpen] = useState(null)
  return (
    <div className="glass anim-fade-up relative overflow-hidden rounded-3xl p-5">
      <div className="absolute -right-12 -bottom-12 h-40 w-40 rounded-full bg-purple-500/20 blur-3xl" />
      <h3 className="relative font-display text-xs font-bold uppercase tracking-[0.2em] text-slate-400">🦋 Pelvic Moves</h3>
      <p className="relative mt-1 text-xs text-slate-500">Strengthen and release the whole pelvic area. One guided routine of each per day keeps its streak. +20 XP · +{CLIMB.move} m each.</p>
      <div className="relative mt-4 space-y-3">
        {MOVES.map((m) => {
          const st = training.moves[m.id]
          const done = st.today > 0
          const secs = planSeconds(m.plan())
          const isOpen = open === m.id
          return (
            <div key={m.id} className="rounded-2xl border p-3.5" style={{ borderColor: done ? `${m.color}66` : 'rgba(255,255,255,0.08)', background: `linear-gradient(135deg, ${m.color}14, transparent 70%)` }}>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-2xl" style={{ background: `${m.color}22` }}>{m.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-white">{m.name}</div>
                  <div className="truncate text-[11px] text-slate-400">{m.focus}</div>
                </div>
                <div className="text-right">
                  <div className="font-display text-lg font-black text-white">🔥{st.streak}</div>
                  <div className="text-[9px] uppercase tracking-wider text-slate-500">best {st.best}</div>
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => onStart(m.id)}
                  className={`flex-1 rounded-xl py-2.5 font-display text-xs font-black tracking-wider ${done ? 'border text-slate-300' : 'text-white'}`}
                  style={done ? { borderColor: `${m.color}55` } : { background: `linear-gradient(90deg, ${m.color}, ${m.color}aa)` }}
                >
                  {done ? "✓ DONE · DO AGAIN" : `START · ~${Math.max(1, Math.round(secs / 60))} MIN`}
                </button>
                <button onClick={() => setOpen(isOpen ? null : m.id)} className="flex items-center gap-1 rounded-xl bg-white/5 px-3 text-[11px] font-semibold text-slate-300">
                  How <ChevronDown size={12} className={`transition ${isOpen ? 'rotate-180' : ''}`} />
                </button>
              </div>
              {isOpen && (
                <ol className="anim-fade-up mt-3 space-y-1.5">
                  {m.how.map((h, i) => (
                    <li key={i} className="flex gap-2 text-xs leading-relaxed text-slate-300">
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white" style={{ background: `${m.color}55` }}>{i + 1}</span>
                      {h}
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ---------------- Exercise ----------------
function ExerciseCard({ training, onLog }) {
  const [type, setType] = useState('home')
  const [mins, setMins] = useState(20)
  const today = training.exerciseToday
  return (
    <div className="glass anim-fade-up relative overflow-hidden rounded-3xl p-5">
      <div className="absolute -left-12 -top-12 h-40 w-40 rounded-full bg-orange-500/20 blur-3xl" />
      <div className="relative flex items-start justify-between">
        <div>
          <h3 className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
            <Dumbbell size={14} className="text-orange-300" /> Exercise
          </h3>
          <div className="mt-1 text-sm text-slate-300">
            Today: <span className="font-semibold text-white">{today} min</span> / {EXERCISE_GOAL} min goal
          </div>
        </div>
        <Streak value={training.exerciseStreak} best={training.exerciseBest} color="#fb923c" />
      </div>
      <div className="relative mt-3">
        <ProgressBar pct={(today / EXERCISE_GOAL) * 100} color="#fb923c" color2="#facc15" />
      </div>

      <div className="relative mt-4 grid grid-cols-4 gap-2">
        {EXERCISE_TYPES.map((t) => (
          <button
            key={t.id}
            onClick={() => setType(t.id)}
            className={`flex flex-col items-center gap-0.5 rounded-xl py-2 text-[10px] ${type === t.id ? 'bg-orange-400/20 text-orange-100 ring-1 ring-orange-300/60' : 'bg-white/5 text-slate-400'}`}
          >
            <span className="text-xl">{t.icon}</span>
            <span className="truncate px-1">{t.label}</span>
          </button>
        ))}
      </div>
      <div className="relative mt-2 grid grid-cols-6 gap-1.5">
        {[10, 15, 20, 30, 45, 60].map((m) => (
          <button key={m} onClick={() => setMins(m)} className={`rounded-lg py-1.5 font-display text-xs font-bold ${mins === m ? 'bg-orange-400/25 text-orange-100' : 'bg-white/5 text-slate-400'}`}>
            {m}m
          </button>
        ))}
      </div>
      <button
        onClick={() => onLog(type, mins)}
        className="relative mt-3 w-full rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 py-3 font-display text-sm font-black tracking-wider text-amber-950 active:scale-[0.98]"
      >
        LOG {mins} MIN {exerciseType(type).label.toUpperCase()}
      </button>
      {training.exerciseList.length > 0 && (
        <div className="relative mt-3 space-y-1">
          {training.exerciseList.map((e, i) => (
            <div key={i} className="flex justify-between rounded-lg bg-white/[0.04] px-3 py-1.5 text-xs text-slate-300">
              <span>
                {exerciseType(e.type).icon} {exerciseType(e.type).label}
              </span>
              <span className="font-semibold text-white">{e.minutes} min</span>
            </div>
          ))}
        </div>
      )}
      <p className="relative mt-2 text-[11px] text-slate-500">Log honestly — {EXERCISE_GOAL}+ minutes keeps the streak and climbs the mountain.</p>
    </div>
  )
}

function Streak({ value, best, color }) {
  return (
    <div className="text-right">
      <div className="flex items-center justify-end gap-1 font-display text-2xl font-black text-white">
        <Flame size={18} style={{ color }} className={value ? 'anim-flicker' : ''} /> {value}
      </div>
      <div className="text-[10px] uppercase tracking-wider text-slate-500">day streak · best {best}</div>
    </div>
  )
}

function TrainingBadges({ state }) {
  const list = BADGES.filter((b) => b.category === 'core' || b.category === 'body')
  return (
    <div className="glass anim-fade-up rounded-3xl p-5">
      <h3 className="mb-3 font-display text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Training badges</h3>
      <div className="grid grid-cols-4 gap-3">
        {list.map((b) => {
          const earned = !!state.badges[b.id]
          const [cur, need] = b.progress(state)
          return (
            <div key={b.id} className="flex flex-col items-center text-center">
              <BadgeIcon design={b.design} rarity={b.rarity} size={58} locked={!earned} glow={false} />
              <div className={`mt-1 text-[10px] font-semibold leading-tight ${earned ? 'text-white' : 'text-slate-500'}`}>{b.name}</div>
              <div className="text-[9px]" style={{ color: earned ? RARITY[b.rarity].color : '#475569' }}>
                {earned ? RARITY[b.rarity].label : `${Math.min(cur, need).toLocaleString()}/${need.toLocaleString()}`}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
