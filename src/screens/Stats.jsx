import { useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { streakSeries, weeklySeries, summary, INTENSITY_LABEL } from '../game/stats'
import { shiftDays, shortDate } from '../game/dates'
import { TRIGGERS } from '../components/RelapseScreen'
import { SectionTitle } from '../components/ui'
import { WATCHES, watchStats } from '../game/watches'

const INT_COLORS = ['#22d3ee', '#4ade80', '#eab308', '#f97316', '#ef4444']

export default function Stats({ game }) {
  const { state, today } = game
  const [range, setRange] = useState('week')

  const streaks = useMemo(() => streakSeries(state.history).slice(-30), [state.history])
  const weeks = useMemo(() => weeklySeries(state, today, 8), [state, today])
  const span = range === 'week' ? 7 : 30
  const cur = useMemo(() => summary(state, shiftDays(today, -(span - 1)), today), [state, today, span])
  const prev = useMemo(() => summary(state, shiftDays(today, -(2 * span - 1)), shiftDays(today, -span)), [state, today, span])

  const totalClean = state.history.filter((h) => !h.masturbated).length
  const pornFree = state.history.filter((h) => h.content === 'none').length
  const urgeRate = state.urgeLog.length ? Math.round((state.urgeLog.filter((u) => u.won).length / state.urgeLog.length) * 100) : 0

  return (
    <div className="space-y-5">
      <div className="anim-fade-up">
        <h1 className="font-display text-2xl font-black text-white">Statistics</h1>
        <p className="mt-1 text-sm text-slate-400">Your recovery, measured. Data never leaves this device.</p>
      </div>

      {/* Hero counters */}
      <div className="anim-fade-up grid grid-cols-2 gap-3">
        <BigStat label="Best streak" value={state.bestStreak} unit="days" color="#fbbf24" />
        <BigStat label="Total clean days" value={totalClean} unit="days" color="#22d3ee" />
        <BigStat label="Porn-free days" value={pornFree} unit="days" color="#4ade80" />
        <BigStat label="Urge win rate" value={urgeRate} unit="%" color="#ec4899" />
      </div>

      {/* Day watches */}
      <div className="glass anim-fade-up rounded-3xl p-5">
        <SectionTitle right={<span className="text-xs text-amber-200">Full-Day streak · {game.fullDayStreak}</span>}>Morning vs evening</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          {Object.values(WATCHES).map((w) => {
            const st = watchStats(state.watchLog?.[w.key])
            const live = game.watches.find((x) => x.key === w.key)
            return (
              <div key={w.key} className="rounded-2xl p-3" style={{ background: `${w.color}14` }}>
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <span className="text-xl">{w.icon}</span> {w.label}
                </div>
                <div className="mt-2 font-display text-3xl font-black text-white">{st.rate === null ? '–' : `${st.rate}%`}</div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400">held rate · {st.held}/{st.logged}</div>
                <div className="mt-2 text-xs text-slate-300">🔥 {live?.streak ?? 0} now · best {state.watchBest?.[w.key] ?? 0}</div>
              </div>
            )
          })}
        </div>
        <WatchVerdict state={state} />
      </div>

      {/* Streak chart */}
      <div className="glass anim-fade-up rounded-3xl p-5">
        <SectionTitle right={<span className="text-xs text-slate-500">last {streaks.length} check-ins</span>}>Masturbation-free streak</SectionTitle>
        {streaks.length < 2 ? <Empty text="Check in for a few nights to see your streak curve." /> : <StreakChart data={streaks} />}
      </div>

      {/* Intensity weekly */}
      <div className="glass anim-fade-up rounded-3xl p-5">
        <SectionTitle right={<span className="text-xs text-slate-500">avg per week</span>}>Porn intensity by week</SectionTitle>
        <IntensityChart weeks={weeks} />
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-400">
          {INTENSITY_LABEL.map((l, i) => (
            <span key={l} className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-sm" style={{ background: INT_COLORS[i] }} /> {l}
            </span>
          ))}
        </div>
      </div>

      {/* Urges */}
      <div className="glass anim-fade-up rounded-3xl p-5">
        <SectionTitle
          right={
            <span className="flex gap-3 text-[10px] text-slate-400">
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-pink-500/50" /> Felt</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-cyan-400" /> Controlled</span>
            </span>
          }
        >
          Urges felt vs controlled
        </SectionTitle>
        <UrgeChart weeks={weeks} />
      </div>

      {/* Reports */}
      <div className="glass anim-fade-up rounded-3xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Summary report</h3>
          <div className="flex rounded-full bg-white/5 p-1 text-xs font-semibold">
            {['week', 'month'].map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`rounded-full px-3 py-1 capitalize transition ${range === r ? 'bg-cyan-400/20 text-cyan-200' : 'text-slate-500'}`}
              >
                {r === 'week' ? 'Weekly' : 'Monthly'}
              </button>
            ))}
          </div>
        </div>
        <p className="mb-3 text-xs text-slate-500">
          {shortDate(shiftDays(today, -(span - 1)))} – {shortDate(today)} · compared to the previous {span} days
        </p>
        <div className="divide-y divide-white/5">
          <Row label="Check-ins" a={cur.checkins} b={prev.checkins} />
          <Row label="Masturbation-free days" a={cur.clean} b={prev.clean} />
          <Row label="Slips" a={cur.slips} b={prev.slips} lowerBetter />
          <Row label="Porn-free days" a={cur.pornFree} b={prev.pornFree} />
          <Row
            label="Avg content level"
            a={cur.avgIntensity}
            b={prev.avgIntensity}
            lowerBetter
            fmt={(v) => (v === null ? '–' : INTENSITY_LABEL[Math.round(v)])}
          />
          <Row label="Urges controlled" a={cur.urgesWon} b={prev.urgesWon} suffix={` / ${cur.urgesFelt}`} />
          <Row label="Quests completed" a={cur.quests} b={prev.quests} />
          <Row label="Journal entries" a={cur.journal} b={prev.journal} />
        </div>
        {cur.topTrigger && (
          <div className="mt-4 rounded-2xl bg-pink-500/10 p-3 text-sm text-pink-100">
            Top trigger this {range}: <b>{TRIGGERS.find((t) => t.id === cur.topTrigger)?.label ?? cur.topTrigger}</b>. Plan a counter-move for it.
          </div>
        )}
        <Verdict cur={cur} prev={prev} range={range} />
      </div>
    </div>
  )
}

function BigStat({ label, value, unit, color }) {
  return (
    <div className="glass relative overflow-hidden rounded-2xl p-4">
      <div className="absolute -right-6 -top-6 h-16 w-16 rounded-full blur-2xl" style={{ background: color, opacity: 0.35 }} />
      <div className="relative font-display text-3xl font-black text-white">
        {value}
        <span className="ml-1 text-xs font-semibold text-slate-500">{unit}</span>
      </div>
      <div className="relative text-[11px] uppercase tracking-wider" style={{ color }}>{label}</div>
    </div>
  )
}

function Empty({ text }) {
  return <div className="flex h-32 items-center justify-center rounded-2xl border border-dashed border-white/10 text-center text-xs text-slate-500">{text}</div>
}

function StreakChart({ data }) {
  const W = 320, H = 150, P = 18
  const max = Math.max(...data.map((d) => d.value), 3)
  const x = (i) => P + (i / (data.length - 1)) * (W - P * 2)
  const y = (v) => H - P - (v / max) * (H - P * 2)
  const line = data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(d.value).toFixed(1)}`).join(' ')
  const area = `${line} L${x(data.length - 1)} ${H - P} L${x(0)} ${H - P} Z`
  const peak = data.reduce((a, d, i) => (d.value > data[a].value ? i : a), 0)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      <defs>
        <linearGradient id="stArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#22d3ee" stopOpacity="0.45" />
          <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="stLine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a855f7" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <g key={f}>
          <line x1={P} x2={W - P} y1={y(max * f)} y2={y(max * f)} stroke="rgba(255,255,255,0.06)" />
          <text x={W - P + 4} y={y(max * f) + 3} fontSize="8" fill="#64748b">{Math.round(max * f)}</text>
        </g>
      ))}
      <path d={area} fill="url(#stArea)" />
      <path d={line} fill="none" stroke="url(#stLine)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 4px #22d3ee)' }} />
      {data.map((d, i) => d.slip && <circle key={i} cx={x(i)} cy={y(0)} r="3.5" fill="#f472b6" stroke="#0b1030" strokeWidth="1.5" />)}
      <circle cx={x(peak)} cy={y(data[peak].value)} r="4" fill="#fbbf24" stroke="#0b1030" strokeWidth="1.5" />
      <text x={x(peak)} y={y(data[peak].value) - 8} fontSize="9" fill="#fbbf24" textAnchor="middle" fontWeight="700">{data[peak].value}d</text>
      <text x={P} y={H - 3} fontSize="8" fill="#64748b">{shortDate(data[0].date)}</text>
      <text x={W - P} y={H - 3} fontSize="8" fill="#64748b" textAnchor="end">{shortDate(data[data.length - 1].date)}</text>
    </svg>
  )
}

function IntensityChart({ weeks }) {
  const W = 320, H = 140, P = 18
  const bw = (W - P * 2) / weeks.length
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      {[1, 2, 3, 4].map((v) => (
        <line key={v} x1={P} x2={W - P} y1={H - P - (v / 4) * (H - P * 2)} y2={H - P - (v / 4) * (H - P * 2)} stroke="rgba(255,255,255,0.06)" />
      ))}
      {weeks.map((w, i) => {
        const v = w.intensity
        const h = v === null ? 4 : Math.max(4, (v / 4) * (H - P * 2))
        const color = v === null ? '#1e293b' : INT_COLORS[Math.round(v)]
        return (
          <g key={w.week}>
            <rect x={P + i * bw + bw * 0.2} y={H - P - h} width={bw * 0.6} height={h} rx="4" fill={color} opacity={v === null ? 1 : 0.9} style={v !== null ? { filter: `drop-shadow(0 0 4px ${color})` } : undefined} />
            <text x={P + i * bw + bw / 2} y={H - 4} fontSize="8" fill="#64748b" textAnchor="middle">{w.label}</text>
          </g>
        )
      })}
    </svg>
  )
}

function UrgeChart({ weeks }) {
  const W = 320, H = 140, P = 18
  const max = Math.max(3, ...weeks.map((w) => w.urgesFelt))
  const bw = (W - P * 2) / weeks.length
  const hh = (v) => (v / max) * (H - P * 2)
  if (!weeks.some((w) => w.urgesFelt)) return <Empty text="Use the SOS button when an urge hits — your wins will show up here." />
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      {weeks.map((w, i) => {
        const x0 = P + i * bw
        return (
          <g key={w.week}>
            <rect x={x0 + bw * 0.15} y={H - P - hh(w.urgesFelt)} width={bw * 0.32} height={Math.max(hh(w.urgesFelt), 2)} rx="3" fill="rgba(236,72,153,0.45)" />
            <rect x={x0 + bw * 0.52} y={H - P - hh(w.urgesWon)} width={bw * 0.32} height={Math.max(hh(w.urgesWon), 2)} rx="3" fill="#22d3ee" style={{ filter: 'drop-shadow(0 0 3px #22d3ee)' }} />
            {w.urgesFelt > 0 && (
              <text x={x0 + bw / 2} y={H - P - hh(w.urgesFelt) - 4} fontSize="8" fill="#cbd5e1" textAnchor="middle">{w.urgesWon}/{w.urgesFelt}</text>
            )}
            <text x={x0 + bw / 2} y={H - 4} fontSize="8" fill="#64748b" textAnchor="middle">{w.label}</text>
          </g>
        )
      })}
    </svg>
  )
}

function Row({ label, a, b, lowerBetter, fmt = (v) => v, suffix = '' }) {
  const both = a !== null && b !== null
  const diff = both ? a - b : 0
  const good = lowerBetter ? diff < 0 : diff > 0
  const Icon = !both || diff === 0 ? Minus : diff > 0 ? ArrowUpRight : ArrowDownRight
  return (
    <div className="flex items-center justify-between py-2.5 text-sm">
      <span className="text-slate-300">{label}</span>
      <span className="flex items-center gap-2">
        <b className="font-display text-white">
          {fmt(a)}
          {suffix}
        </b>
        <Icon size={14} className={!both || diff === 0 ? 'text-slate-600' : good ? 'text-emerald-400' : 'text-pink-400'} />
      </span>
    </div>
  )
}

function Verdict({ cur, prev, range }) {
  if (!cur.checkins) return <p className="mt-4 text-xs text-slate-500">No check-ins in this {range} yet.</p>
  const better = cur.clean - cur.slips > prev.clean - prev.slips
  return (
    <div className={`mt-4 rounded-2xl p-3 text-sm ${better ? 'bg-emerald-400/10 text-emerald-100' : 'bg-white/5 text-slate-300'}`}>
      {better
        ? `📈 Stronger than the previous ${range}. Keep stacking clean days.`
        : `🧭 A tougher ${range}. Look at your top trigger and pick one quest to defend against it.`}
    </div>
  )
}

function WatchVerdict({ state }) {
  const m = watchStats(state.watchLog?.morning)
  const e = watchStats(state.watchLog?.evening)
  if (m.logged < 3 || e.logged < 3) return <p className="mt-3 text-xs text-slate-500">Log both watches for a few days to find your weaker time of day.</p>
  if (Math.abs(m.rate - e.rate) < 10) return <p className="mt-3 text-xs text-emerald-200">⚖️ Balanced control across the day. Keep both watches strong.</p>
  const weak = m.rate < e.rate ? 'mornings' : 'evenings'
  return (
    <p className="mt-3 rounded-xl bg-pink-500/10 p-2.5 text-xs text-pink-100">
      ⚠️ Your {weak} are weaker. Plan your {weak === 'mornings' ? 'wake-up routine (phone away, get out of bed fast)' : 'evenings (screens off early, phone out of the bedroom)'}.
    </p>
  )
}
