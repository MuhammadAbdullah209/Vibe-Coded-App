import { useEffect } from 'react'
import { LEVELS, MASTERY, MAX_LEVEL, contentById } from '../data/levels'
import { BADGES, RARITY } from '../data/badges'
import { bossById } from '../data/bosses'
import { ALL_QUESTS_BONUS_XP } from '../data/quests'
import { sfx } from '../game/sound'
import { WATCHES } from '../game/watches'
import { CAMPS } from '../game/training'
import BadgeIcon from './BadgeIcon'
import Avatar, { avatarTitle } from './Avatar'
import { Confetti } from './ui'

export default function EventModal({ event, onClose, soundOn }) {
  useEffect(() => {
    if (!event || !soundOn) return
    if (event.type === 'levelup' || event.type === 'mastery') sfx.levelUp()
    else if (event.type === 'focus') sfx.success()
    else if (event.type === 'camp' || event.type === 'kegelLevel') sfx.badge()
    else if (event.type === 'badge' || event.type === 'boss') sfx.badge()
    else if (event.type === 'watch') (event.held ? sfx.success : sfx.soft)()
    else if (event.type === 'allquests' || (event.type === 'checkin' && event.entry.outcome === 'success')) sfx.success()
    else sfx.soft()
  }, [event, soundOn])

  if (!event) return null

  let body = null
  let celebrate = false
  let accent = '#a855f7'
  let cta = 'CONTINUE'

  if (event.type === 'levelup') {
    const to = LEVELS[event.to]
    const from = LEVELS[event.from]
    celebrate = true
    accent = to.color
    body = (
      <>
        <div className="font-display text-xs font-bold tracking-[0.4em] text-amber-300">STAGE UNLOCKED</div>
        <div className="relative my-4 flex items-end justify-center gap-2">
          <div className="light-rays" />
          <Avatar level={event.to} size={130} className="anim-pop" />
          <BadgeIcon design={to.design} size={96} rarity={event.to >= 4 ? 'legendary' : 'epic'} className="anim-pop -ml-6 mb-2" />
        </div>
        <div className="font-display text-sm font-bold tracking-[0.3em]" style={{ color: to.color }}>
          {to.tag} · {avatarTitle(event.to).toUpperCase()}
        </div>
        <h2 className="font-display text-3xl font-black text-white">{to.name}</h2>
        <p className="mt-1 text-sm text-slate-300">{to.content}</p>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-2xl bg-red-500/10 p-3">
            <div className="text-[10px] uppercase tracking-widest text-red-300">Intensity</div>
            <div className="font-display font-bold text-white">{from.intensity}% → {to.intensity}%</div>
          </div>
          <div className="rounded-2xl bg-cyan-500/10 p-3">
            <div className="text-[10px] uppercase tracking-widest text-cyan-300">Control</div>
            <div className="font-display font-bold text-white">{from.control}% → {to.control}%</div>
          </div>
        </div>
        <p className="mt-3 text-sm text-slate-400">Your avatar evolved. {to.description}</p>
      </>
    )
  } else if (event.type === 'mastery') {
    const m = MASTERY[event.tier]
    celebrate = true
    accent = m.color
    body = (
      <>
        <div className="font-display text-xs font-bold tracking-[0.4em] text-amber-300">MASTERY UNLOCKED</div>
        <div className="relative my-6 flex justify-center">
          <div className="light-rays" />
          <BadgeIcon design={m.design} size={160} rarity={event.tier >= 4 ? 'mythic' : 'legendary'} className="anim-pop" />
        </div>
        <div className="font-display text-sm font-bold tracking-[0.3em]" style={{ color: m.color }}>{m.tag}</div>
        <h2 className="font-display text-3xl font-black text-white">{m.name}</h2>
        <p className="mt-2 text-sm text-slate-300">{m.perk}</p>
        <div className="mt-3 font-display text-xl font-black text-amber-300">+200 XP</div>
      </>
    )
  } else if (event.type === 'camp') {
    const c = CAMPS[event.campIdx]
    celebrate = !event.again
    accent = '#38bdf8'
    body = (
      <>
        <div className="font-display text-xs font-bold tracking-[0.4em] text-sky-300">{event.again ? 'BACK ON TRACK' : 'NEW CAMP REACHED'}</div>
        <div className="my-4 text-7xl anim-pop">{c.icon}</div>
        <h2 className="font-display text-3xl font-black text-white">{c.name}</h2>
        <div className="mt-1 font-display text-lg font-bold text-sky-200">{event.alt.toLocaleString()} m</div>
        <p className="mt-2 text-sm text-slate-300">
          {c.id === 'summit'
            ? 'You stood on the summit of the Consistency Mountain. Daily discipline built this — not motivation.'
            : 'Every day you train, you climb. Miss a day and the mountain pulls you down — keep going.'}
        </p>
        {!event.again && <div className="mt-3 font-display text-xl font-black text-amber-300">+100 XP</div>}
      </>
    )
  } else if (event.type === 'kegelLevel') {
    const l = event.level
    celebrate = true
    accent = l.color
    body = (
      <>
        <div className="font-display text-xs font-bold tracking-[0.4em]" style={{ color: l.color }}>PELVIC FLOOR LEVEL UP</div>
        <div className="my-4 text-7xl anim-pop">🎯</div>
        <h2 className="font-display text-3xl font-black text-white">Level {l.level} · {l.name}</h2>
        <p className="mt-2 text-sm text-slate-300">
          Your routine gets stronger: {l.reps} squeezes held {l.hold}s{l.flicks ? ` + ${l.flicks} quick flicks` : ''}. Your control is building.
        </p>
      </>
    )
  } else if (event.type === 'focus') {
    accent = '#22d3ee'
    celebrate = true
    body = (
      <>
        <div className="font-display text-xs font-bold tracking-[0.4em] text-cyan-300">FOCUS SESSION COMPLETE</div>
        <div className="my-4 text-7xl anim-pop">🔥</div>
        <h2 className="font-display text-3xl font-black text-white">{event.minutes} minutes forged</h2>
        {event.task && <p className="mt-1 text-sm text-slate-400">“{event.task}”</p>}
        <p className="mt-2 text-sm text-slate-300">That’s time invested in your future instead of a screen. This is how you move forward.</p>
        <div className="mt-3 font-display text-xl font-black text-amber-300">+{event.xp} XP</div>
      </>
    )
  } else if (event.type === 'badge') {
    const b = BADGES.find((x) => x.id === event.badgeId)
    const rar = RARITY[b.rarity]
    celebrate = true
    accent = b.design.accent
    body = (
      <>
        <div className="font-display text-xs font-bold tracking-[0.4em] text-amber-300">NEW BADGE EARNED</div>
        <div className="relative my-6 flex justify-center">
          <div className="light-rays" />
          <BadgeIcon design={b.design} size={170} rarity={b.rarity} className="anim-pop" />
        </div>
        <span className="rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.3em]" style={{ color: rar.color, background: `${rar.color}1f` }}>
          {rar.label}
        </span>
        <h2 className="mt-2 font-display text-3xl font-black text-white">{b.name}</h2>
        <p className="mt-2 text-slate-300">{b.description}</p>
      </>
    )
  } else if (event.type === 'boss') {
    const b = bossById(event.bossId)
    celebrate = true
    accent = b.color
    body = (
      <>
        <div className="font-display text-xs font-bold tracking-[0.4em] text-amber-300">WEEKLY BOSS DEFEATED</div>
        <div className="my-5 text-8xl anim-pop">{b.icon}</div>
        <h2 className="font-display text-3xl font-black text-white">{b.name}</h2>
        <p className="mt-2 text-slate-300">{b.text}</p>
        <div className="mt-4 font-display text-2xl font-black text-amber-300">+{b.xp} XP</div>
      </>
    )
  } else if (event.type === 'watch') {
    const w = WATCHES[event.watch]
    celebrate = event.held && event.streak > 0 && event.streak % 7 === 0
    accent = event.held ? w.color : '#f472b6'
    body = event.held ? (
      <>
        <div className="font-display text-xs font-bold tracking-[0.4em]" style={{ color: w.color }}>{w.label.toUpperCase()} HELD</div>
        <div className="my-4 text-7xl anim-pop">{w.icon}</div>
        <h2 className="font-display text-3xl font-black text-white">{event.streak}-day streak</h2>
        <p className="mt-2 text-sm text-slate-300">
          {event.watch === 'morning'
            ? 'Morning secured. Don’t spend this win later — the Evening Watch is its own battle.'
            : 'Evening secured. The hardest hours are behind you — finish with your nightly check-in.'}
        </p>
        <div className="mt-3 font-display text-lg font-black text-amber-300">+20 XP</div>
      </>
    ) : (
      <>
        <div className="font-display text-xs font-bold tracking-[0.4em] text-pink-300">{w.label.toUpperCase()}</div>
        <div className="my-4 text-7xl anim-pop">🫂</div>
        <h2 className="font-display text-2xl font-black text-white">Logged honestly</h2>
        <p className="mt-2 text-sm text-slate-300">
          This watch’s streak restarts — the other watch is still yours to protect. One slip in one part of the day doesn’t have to become the whole day.
        </p>
      </>
    )
  } else if (event.type === 'allquests') {
    celebrate = true
    accent = '#fbbf24'
    body = (
      <>
        <div className="my-4 text-7xl anim-pop">🎁</div>
        <h2 className="font-display text-2xl font-black text-white">All quests complete!</h2>
        <p className="mt-2 text-slate-300">Bonus chest opened: +{ALL_QUESTS_BONUS_XP} XP. That’s how a champion plays.</p>
      </>
    )
  } else if (event.type === 'breach') {
    accent = '#ef4444'
    cta = 'I UNDERSTAND'
    body = (
      <>
        <div className="font-display text-xs font-bold tracking-[0.4em] text-red-400">HARD LOCK BREACH</div>
        <div className="my-4 text-7xl anim-pop">🔓</div>
        <h2 className="font-display text-2xl font-black text-white">Your lock was breached</h2>
        <p className="mt-2 text-sm text-slate-300">
          You logged {contentById(event.entry.content).label.toLowerCase()} while Hard Lock was active. Your Clean Mode day count has been reset to 0.
          Your no-masturbation streak ({event.streak} days) is still alive — protect it.
        </p>
        <p className="mt-3 rounded-2xl bg-red-500/10 p-3 text-xs text-red-200">
          Tomorrow: blockers on, phone out of the bedroom, and use SOS at the first urge.
        </p>
      </>
    )
  } else if (event.type === 'checkin') {
    const { entry, streak, progressDays, levelAfter, belowLevel } = event
    const lvl = LEVELS[levelAfter]
    const c = contentById(entry.content)
    const leveled = levelAfter !== entry.level
    const map = {
      success: { emoji: '🛡️', title: 'Victory Night!', color: '#4ade80', text: 'A successful day at your stage. Your control is growing.' },
      hold: {
        emoji: '⏸️',
        title: 'Streak Alive',
        color: '#fbbf24',
        text: `No masturbation — huge. But ${c.label.toLowerCase()} is above your stage, so stage progress is paused. Lower it tomorrow to keep unlocking.`,
      },
    }
    const o = map[entry.outcome] ?? map.hold
    celebrate = entry.outcome === 'success'
    accent = o.color
    body = (
      <>
        <div className="font-display text-xs font-bold tracking-[0.4em] text-slate-400">NIGHT REPORT</div>
        <div className="my-4 text-7xl anim-pop">{o.emoji}</div>
        <h2 className="font-display text-3xl font-black" style={{ color: o.color }}>{o.title}</h2>
        <p className="mt-2 text-sm text-slate-300">{o.text}</p>
        {belowLevel && entry.level > 0 && <p className="mt-2 text-sm font-semibold text-cyan-300">⚡ Played below your stage — bonus XP!</p>}
        <div className="mt-5 grid grid-cols-3 gap-2 text-center">
          <Pill label="Streak" value={`${streak}🔥`} />
          <Pill label="XP" value={`+${entry.xp}`} gold />
          <Pill label={leveled ? 'Stage' : 'Progress'} value={leveled ? 'UP!' : levelAfter >= MAX_LEVEL ? '∞' : `${progressDays}/${lvl.daysToAdvance}`} />
        </div>
      </>
    )
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-5">
      <div className="anim-fade-in absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onClose} />
      {celebrate && <Confetti count={event.type === 'levelup' ? 120 : 70} />}
      <div
        className="anim-pop relative max-h-[92vh] w-full max-w-sm overflow-y-auto rounded-3xl border border-white/10 bg-[#0b1030] p-6 text-center no-scrollbar"
        style={{ boxShadow: `0 0 80px -10px ${accent}` }}
      >
        <div className="absolute -top-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full blur-3xl" style={{ background: accent, opacity: 0.35 }} />
        <div className="relative">
          {body}
          <button onClick={onClose} className="btn-primary mt-6 w-full rounded-2xl py-3.5 font-display font-bold tracking-wider text-white active:scale-[0.98]">
            {cta}
          </button>
        </div>
      </div>
    </div>
  )
}

function Pill({ label, value, gold }) {
  return (
    <div className="rounded-2xl bg-white/5 p-2.5">
      <div className="text-[10px] uppercase tracking-widest text-slate-500">{label}</div>
      <div className={`font-display text-lg font-black ${gold ? 'text-amber-300' : 'text-white'}`}>{value}</div>
    </div>
  )
}
