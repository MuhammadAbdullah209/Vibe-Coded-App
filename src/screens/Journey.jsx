import { Check, Lock } from 'lucide-react'
import { LEVELS, MAX_LEVEL, MASTERY } from '../data/levels'
import BadgeIcon from '../components/BadgeIcon'
import Avatar from '../components/Avatar'
import { ProgressBar } from '../components/ui'

const VW = 360
const VH = 900
// Waypoints climbing from the valley (Dark Zone) to the summit (Clean Mode)
const NODES = [
  [92, 828],
  [262, 700],
  [98, 568],
  [256, 432],
  [150, 300],
  [180, 118],
]
const RARITY_BY_LEVEL = ['common', 'rare', 'rare', 'epic', 'epic', 'mythic']

const segPath = ([ax, ay], [bx, by]) => {
  const my = (ay + by) / 2
  return `M${ax} ${ay} C${ax} ${my} ${bx} ${my} ${bx} ${by}`
}

const STARS = Array.from({ length: 40 }, (_, i) => [((i * 97) % 350) + 5, ((i * 53) % 330) + 8, ((i * 7) % 3) * 0.4 + 0.5])

export default function Journey({ game }) {
  const { state, progress } = game
  const L = state.level
  const pct = L >= MAX_LEVEL ? 100 : progress.pct

  return (
    <div className="space-y-5">
      <div className="anim-fade-up">
        <h1 className="font-display text-2xl font-black text-white">The Climb</h1>
        <p className="mt-1 text-sm text-slate-400">From the dark valley to the clean summit. One switchback at a time.</p>
      </div>

      {/* Mountain */}
      <div className="anim-fade-up relative overflow-hidden rounded-[28px] border border-white/10" style={{ aspectRatio: `${VW} / ${VH}` }}>
        <svg viewBox={`0 0 ${VW} ${VH}`} className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0b1a3a" />
              <stop offset="0.45" stopColor="#1b1446" />
              <stop offset="1" stopColor="#090b1c" />
            </linearGradient>
            <radialGradient id="summitGlow" cx="0.5" cy="0.12" r="0.45">
              <stop offset="0" stopColor="#67e8f9" stopOpacity="0.55" />
              <stop offset="1" stopColor="#67e8f9" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="mtn" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#4c4f86" />
              <stop offset="0.35" stopColor="#2e2c63" />
              <stop offset="1" stopColor="#241d52" />
            </linearGradient>
            <linearGradient id="mtnBack" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3b2a6b" />
              <stop offset="1" stopColor="#140f30" />
            </linearGradient>
            <linearGradient id="trail" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#ef4444" />
              <stop offset="0.4" stopColor="#f59e0b" />
              <stop offset="0.7" stopColor="#4ade80" />
              <stop offset="1" stopColor="#22d3ee" />
            </linearGradient>
            <linearGradient id="valleyFog" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ef4444" stopOpacity="0" />
              <stop offset="1" stopColor="#ef4444" stopOpacity="0.22" />
            </linearGradient>
          </defs>

          <rect width={VW} height={VH} fill="url(#sky)" />
          <rect width={VW} height={VH} fill="url(#summitGlow)" />
          {STARS.map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity="0.6">
              <animate attributeName="opacity" values="0.2;0.9;0.2" dur={`${2 + (i % 5)}s`} repeatCount="indefinite" />
            </circle>
          ))}

          {/* back ranges */}
          <path d="M0 520 L50 430 L90 470 L140 360 L170 420 L210 330 L260 410 L300 350 L360 440 L360 900 L0 900 Z" fill="url(#mtnBack)" opacity="0.7" />
          {/* main mountain */}
          <path
            d="M0 900 L0 660 L36 610 L66 480 L112 430 L132 310 L162 200 L180 74 L200 176 L232 268 L252 388 L292 456 L322 566 L360 610 L360 900 Z"
            fill="url(#mtn)"
          />
          {/* ridge highlights */}
          <path d="M180 74 L162 200 L132 310 L112 430 L66 480 L36 610" fill="none" stroke="rgba(165,180,252,0.25)" strokeWidth="1.5" />
          {/* snow cap */}
          <path d="M148 250 L162 200 L180 74 L200 176 L218 230 L204 218 L192 236 L178 212 L164 232 Z" fill="#e0f2fe" opacity="0.9" />
          {/* trees */}
          {[[20, 870], [44, 858], [300, 860], [330, 846], [312, 880], [64, 884], [250, 884]].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y} l-9 18 h18 Z M${x} ${y + 8} l-11 18 h22 Z`} fill="#0d2a26" />
          ))}
          <rect x="0" y="700" width={VW} height="200" fill="url(#valleyFog)" />

          {/* trail: full path (dim) */}
          {NODES.slice(0, -1).map((a, i) => (
            <path key={`d${i}`} d={segPath(a, NODES[i + 1])} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="3" strokeDasharray="1 7" strokeLinecap="round" />
          ))}
          {/* walked trail */}
          {NODES.slice(0, -1).map((a, i) => {
            if (i > L) return null
            const part = i < L ? 100 : pct
            if (part <= 0) return null
            return (
              <path
                key={`w${i}`}
                d={segPath(a, NODES[i + 1])}
                pathLength="100"
                fill="none"
                stroke={LEVELS[i + 1].color}
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={`${part} 100`}
                style={{ filter: `drop-shadow(0 0 6px ${LEVELS[i + 1].color})` }}
              />
            )
          })}
          {/* summit flag */}
          <path d="M180 74 V40" stroke="#e2e8f0" strokeWidth="2" />
          <path d="M180 40 L204 48 L180 56 Z" fill={L >= MAX_LEVEL ? '#22d3ee' : '#475569'}>
            <animate attributeName="d" values="M180 40 L204 48 L180 56 Z;M180 40 L202 50 L180 56 Z;M180 40 L204 48 L180 56 Z" dur="2s" repeatCount="indefinite" />
          </path>
        </svg>

        {/* nodes */}
        {LEVELS.map((l, i) => {
          const [x, y] = NODES[i]
          const status = i < L ? 'done' : i === L ? 'current' : 'locked'
          const size = status === 'current' ? 74 : 58
          const labelLeft = x > VW / 2
          return (
            <div key={l.key} className="absolute" style={{ left: `${(x / VW) * 100}%`, top: `${(y / VH) * 100}%`, transform: 'translate(-50%, -50%)' }}>
              <div className="relative">
                {status === 'current' && <div className="absolute inset-0 m-auto h-16 w-16 rounded-full anim-glow" style={{ background: `${l.color}66`, filter: 'blur(16px)' }} />}
                <BadgeIcon design={l.design} size={size} rarity={RARITY_BY_LEVEL[i]} locked={status === 'locked'} glow={status !== 'locked'} />
                {status === 'done' && (
                  <div className="absolute -bottom-0.5 -right-0.5 rounded-full bg-emerald-400 p-0.5 text-emerald-950 ring-2 ring-[#0b1030]">
                    <Check size={10} strokeWidth={4} />
                  </div>
                )}
                <div
                  className={`absolute top-1/2 w-max max-w-[120px] -translate-y-1/2 rounded-xl border px-2 py-1 backdrop-blur ${labelLeft ? 'right-full mr-1.5 text-right' : 'left-full ml-1.5'}`}
                  style={{
                    borderColor: status === 'locked' ? 'rgba(255,255,255,0.06)' : `${l.color}55`,
                    background: 'rgba(7,10,26,0.72)',
                  }}
                >
                  <div className="font-display text-[8px] font-bold tracking-[0.2em]" style={{ color: status === 'locked' ? '#64748b' : l.color }}>
                    {l.tag}
                  </div>
                  <div className={`text-[11px] font-bold leading-tight ${status === 'locked' ? 'text-slate-500' : 'text-white'}`}>{l.name}</div>
                  {status === 'current' && L < MAX_LEVEL && <div className="text-[9px] text-cyan-300">{progress.done}/{progress.need} days</div>}
                </div>
                {status === 'current' && (
                  <div className={`absolute bottom-[70%] anim-float ${labelLeft ? 'left-[55%]' : 'right-[55%]'}`}>
                    <Avatar level={L} size={56} />
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Stage details */}
      <div className="space-y-3">
        <h2 className="font-display text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Stage details</h2>
        {LEVELS.map((l, i) => {
          const status = i < L ? 'done' : i === L ? 'current' : 'locked'
          return (
            <div
              key={l.key}
              className={`rounded-2xl border p-4 ${status === 'current' ? 'bg-white/[0.07]' : 'border-white/5 bg-white/[0.02]'}`}
              style={status === 'current' ? { borderColor: `${l.color}80`, boxShadow: `0 0 30px -12px ${l.color}` } : undefined}
            >
              <div className="flex items-center gap-3">
                <BadgeIcon design={l.design} size={44} rarity={RARITY_BY_LEVEL[i]} locked={status === 'locked'} glow={false} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-[9px] font-bold tracking-[0.2em]" style={{ color: status === 'locked' ? '#64748b' : l.color }}>{l.tag}</span>
                    {status === 'done' && <span className="text-[9px] font-bold uppercase tracking-widest text-emerald-400">Cleared</span>}
                    {status === 'current' && <span className="rounded-full px-1.5 text-[9px] font-bold uppercase tracking-widest" style={{ background: `${l.color}30`, color: l.accent }}>You are here</span>}
                  </div>
                  <div className={`font-semibold ${status === 'locked' ? 'text-slate-500' : 'text-white'}`}>{l.name}</div>
                  <div className="truncate text-xs text-slate-400">{l.content}</div>
                </div>
                {status === 'locked' && <Lock size={14} className="text-slate-600" />}
              </div>
              {status === 'current' && (
                <div className="mt-3">
                  <p className="mb-2 text-xs text-slate-300">{l.description}</p>
                  {i < MAX_LEVEL ? (
                    <>
                      <ProgressBar pct={progress.pct} color={l.color} color2={LEVELS[i + 1].color} />
                      <div className="mt-1.5 text-[11px] text-slate-400">{progress.done}/{progress.need} successful days to unlock {LEVELS[i + 1].name}</div>
                    </>
                  ) : (
                    <div className="text-[11px] text-cyan-300">Summit reached — {state.cleanDays} clean days and counting.</div>
                  )}
                </div>
              )}
              {status === 'locked' && <div className="mt-2 text-[11px] text-slate-600">Unlock: {LEVELS[i - 1].daysToAdvance} successful days at {LEVELS[i - 1].name}</div>}
            </div>
          )
        })}
      </div>

      {/* Mastery levels beyond the summit */}
      <div className="space-y-3">
        <div>
          <h2 className="font-display text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Beyond the summit · Mastery</h2>
          <p className="mt-1 text-xs text-slate-500">Reaching Clean Mode isn’t the end. Unlock 6 Mastery levels by stacking clean days in Clean Mode — a breach resets the count, so guard them.</p>
        </div>
        {MASTERY.map((m, i) => {
          const atSummit = L >= MAX_LEVEL
          const status = atSummit && game.mastery.tier >= i ? 'done' : atSummit && game.mastery.tier + 1 === i ? 'current' : 'locked'
          const prevDays = i === 0 ? 0 : MASTERY[i - 1].days
          return (
            <div
              key={m.name}
              className={`rounded-2xl border p-4 ${status === 'current' ? 'bg-white/[0.07]' : 'border-white/5 bg-white/[0.02]'}`}
              style={status !== 'locked' ? { borderColor: `${m.color}66` } : undefined}
            >
              <div className="flex items-center gap-3">
                <BadgeIcon design={m.design} size={44} rarity={i >= 4 ? 'mythic' : i >= 2 ? 'legendary' : 'epic'} locked={status === 'locked'} glow={false} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-[9px] font-bold tracking-[0.2em]" style={{ color: status === 'locked' ? '#64748b' : m.color }}>{m.tag}</span>
                    {status === 'done' && <span className="text-[9px] font-bold uppercase tracking-widest text-emerald-400">Unlocked</span>}
                    {status === 'current' && <span className="rounded-full px-1.5 text-[9px] font-bold uppercase tracking-widest" style={{ background: `${m.color}30`, color: m.color }}>Next</span>}
                  </div>
                  <div className={`font-semibold ${status === 'locked' ? 'text-slate-500' : 'text-white'}`}>{m.name}</div>
                  <div className="text-xs text-slate-400">{m.days} clean days in Clean Mode</div>
                </div>
                {status === 'locked' && <Lock size={14} className="text-slate-600" />}
                {status === 'done' && <Check size={16} className="text-emerald-400" />}
              </div>
              {status === 'current' && (
                <div className="mt-3">
                  <ProgressBar pct={((state.cleanDays - prevDays) / (m.days - prevDays)) * 100} color={m.color} color2="#ffffff" />
                  <div className="mt-1.5 text-[11px] text-slate-400">{state.cleanDays}/{m.days} clean days · {m.perk}</div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className="glass rounded-3xl p-5 text-sm text-slate-300">
        <div className="font-display text-xs font-bold uppercase tracking-widest text-slate-400">Rules of the climb</div>
        <ul className="mt-3 space-y-2">
          <li>✅ <b className="text-white">Successful day</b> = no masturbation and content at or below your stage.</li>
          <li>⏸️ <b className="text-white">Hold day</b> = no masturbation but content above your stage. Streak lives, progress pauses.</li>
          <li>🔁 <b className="text-white">Slip</b> = choose: hold position (stage progress resets) or step back one level strategically.</li>
          <li>🔒 <b className="text-white">Hard Lock</b> (summit only) = any content is a breach and resets Clean Mode days.</li>
        </ul>
      </div>
    </div>
  )
}
