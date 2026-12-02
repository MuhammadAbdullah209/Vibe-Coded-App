import { Check, Gift, Info, Skull } from 'lucide-react'
import { shiftDays, shortDate } from '../game/dates'
import { LEVELS } from '../data/levels'
import { ALL_QUESTS_BONUS_XP } from '../data/quests'
import { ProgressBar, SectionTitle } from '../components/ui'
import { XP } from '../game/useGame'
import FocusForge from '../components/FocusForge'

export default function Quests({ game, onToggle, actions }) {
  const { state, quests, questsDone, today } = game
  const lvl = LEVELS[state.level]
  const doneCount = questsDone.length
  const allDone = doneCount === quests.length
  const xpToday = quests.filter((q) => questsDone.includes(q.id)).reduce((a, q) => a + q.xp, 0)

  return (
    <div className="space-y-5">
      <div className="anim-fade-up">
        <h1 className="font-display text-2xl font-black text-white">Quests & Bosses</h1>
        <p className="mt-1 text-sm text-slate-400">
          Tuned for <span style={{ color: lvl.color }}>{lvl.name}</span> · refresh at midnight
        </p>
      </div>

      <BossSection game={game} actions={actions} />

      <FocusForge focus={state.focus} focusToday={game.focusToday} onStart={actions.startFocus} onCancel={actions.cancelFocus} onComplete={actions.completeFocus} />

      <h2 className="pt-1 font-display text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Daily quests</h2>
      <div className="glass anim-fade-up rounded-3xl p-5">
        <div className="flex items-end justify-between">
          <div>
            <div className="font-display text-4xl font-black text-white">
              {doneCount}
              <span className="text-xl text-slate-500">/{quests.length}</span>
            </div>
            <div className="text-xs text-slate-400">quests completed today</div>
          </div>
          <div className="text-right">
            <div className="font-display text-xl font-bold text-amber-300">+{xpToday} XP</div>
            <div className="text-xs text-slate-400">earned today</div>
          </div>
        </div>
        <div className="mt-4">
          <ProgressBar pct={(doneCount / quests.length) * 100} color="#22d3ee" color2="#fbbf24" height={10} />
        </div>
        <div
          className={`mt-4 flex items-center gap-2 rounded-xl p-3 text-xs ${
            allDone ? 'bg-amber-400/15 text-amber-200' : 'bg-white/5 text-slate-400'
          }`}
        >
          <Gift size={16} />
          {allDone || state.questBonus[today]
            ? `Bonus chest claimed: +${ALL_QUESTS_BONUS_XP} XP!`
            : `Complete all ${quests.length} quests for a +${ALL_QUESTS_BONUS_XP} XP bonus chest.`}
        </div>
      </div>

      <div className="space-y-3">
        {quests.map((q, i) => {
          const done = questsDone.includes(q.id)
          return (
            <button
              key={q.id}
              onClick={() => onToggle(q.id)}
              className={`anim-fade-up relative flex w-full items-center gap-4 overflow-hidden rounded-2xl border p-4 text-left transition active:scale-[0.98] ${
                done ? 'border-emerald-400/30 bg-emerald-400/[0.07]' : 'glass'
              }`}
              style={{ animationDelay: `${i * 60}ms` }}
            >
              {q.main && !done && (
                <span className="absolute right-3 top-2 rounded-full bg-purple-500/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-purple-300">
                  Main quest
                </span>
              )}
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl transition ${
                  done ? 'bg-emerald-400/20' : 'bg-white/5'
                }`}
              >
                {q.icon}
              </div>
              <div className="min-w-0 flex-1 pt-1">
                <div className={`text-sm font-medium ${done ? 'text-slate-400 line-through' : 'text-white'}`}>{q.text}</div>
                <div className="mt-1 text-xs font-bold text-amber-300">+{q.xp} XP</div>
              </div>
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition ${
                  done ? 'scale-110 border-emerald-400 bg-emerald-400 text-emerald-950' : 'border-slate-600'
                }`}
              >
                {done && <Check size={18} strokeWidth={3} />}
              </div>
            </button>
          )
        })}
      </div>

      <div className="glass rounded-3xl p-5">
        <SectionTitle>How to earn XP</SectionTitle>
        <ul className="space-y-2 text-sm text-slate-300">
          <li className="flex justify-between"><span>Nightly check-in (always — even after a slip)</span><b className="text-amber-300">+{XP.checkIn}</b></li>
          <li className="flex justify-between"><span>Clean day at your level</span><b className="text-amber-300">+{XP.success}</b></li>
          <li className="flex justify-between"><span>Playing below your level’s intensity</span><b className="text-amber-300">+{XP.belowLevel}</b></li>
          <li className="flex justify-between"><span>Defeating an urge</span><b className="text-amber-300">+{XP.urge}</b></li>
          <li className="flex justify-between"><span>Unlocking a new stage</span><b className="text-amber-300">+{XP.levelUp}</b></li>
        </ul>
        <p className="mt-3 flex gap-2 text-xs text-slate-500">
          <Info size={14} className="shrink-0" /> Quests are honor-based. Only tick them when you really did them — you’re playing for yourself.
        </p>
      </div>
    </div>
  )
}

function BossSection({ game, actions }) {
  const { bosses, week } = game
  const weekEnd = shiftDays(week, 6)
  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between">
        <h2 className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
          <Skull size={14} className="text-pink-400" /> Weekly boss challenges
        </h2>
        <span className="text-[11px] text-slate-500">
          {shortDate(week)} – {shortDate(weekEnd)}
        </span>
      </div>
      {bosses.map((b, i) => {
        const pct = (b.value / b.target) * 100
        const ready = b.value >= b.target && !b.claimed
        return (
          <div
            key={b.id}
            className="anim-fade-up relative overflow-hidden rounded-3xl border p-4"
            style={{
              animationDelay: `${i * 70}ms`,
              borderColor: b.claimed ? 'rgba(74,222,128,0.35)' : `${b.color}55`,
              background: `linear-gradient(135deg, ${b.color}22, rgba(10,14,36,0.85) 60%)`,
              boxShadow: ready ? `0 0 30px -8px ${b.color}` : undefined,
            }}
          >
            <div className="absolute -right-4 -top-6 text-8xl opacity-10">{b.icon}</div>
            <div className="relative flex items-start gap-3">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl" style={{ background: `${b.color}26`, boxShadow: `inset 0 0 0 1px ${b.color}55` }}>
                {b.icon}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-black text-white">{b.name}</span>
                  {b.manual && <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-slate-300">honor</span>}
                </div>
                <p className="text-xs text-slate-300">{b.text}</p>
                <div className="mt-2.5 flex items-center gap-2">
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-black/40">
                    <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${b.color}, #fbbf24)`, boxShadow: `0 0 8px ${b.color}` }} />
                  </div>
                  <span className="font-display text-xs font-bold text-white">{b.value}/{b.target}</span>
                </div>
              </div>
            </div>
            <div className="relative mt-3 flex items-center gap-2">
              <span className="text-xs font-bold text-amber-300">+{b.xp} XP · boss badge progress</span>
              <span className="flex-1" />
              {b.manual && !b.claimed && b.value < b.target && (
                <button
                  onClick={() => actions.tickBoss(b.id)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${b.tickedToday ? 'bg-emerald-400/20 text-emerald-200' : 'bg-white/10 text-white'}`}
                >
                  {b.tickedToday ? '✓ Done today' : 'Mark today done'}
                </button>
              )}
              {ready && (
                <button onClick={() => actions.claimBoss(b.id)} className="btn-gold shimmer rounded-full px-4 py-1.5 font-display text-xs font-black text-amber-950">
                  CLAIM VICTORY
                </button>
              )}
              {b.claimed && <span className="rounded-full bg-emerald-400/15 px-3 py-1.5 text-xs font-bold text-emerald-300">⚔️ Defeated</span>}
            </div>
          </div>
        )
      })}
    </div>
  )
}
