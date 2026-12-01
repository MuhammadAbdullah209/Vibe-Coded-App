import { useState } from 'react'
import { BADGES, RARITY, CATEGORIES } from '../data/badges'
import BadgeIcon from '../components/BadgeIcon'
import { BackHeader, ProgressBar, Sheet, SectionTitle } from '../components/ui'

export default function Hall({ game, onBack }) {
  const { state } = game
  const [selected, setSelected] = useState(null)
  const [filter, setFilter] = useState('all')
  const earned = BADGES.filter((b) => state.badges[b.id])
  const sel = BADGES.find((b) => b.id === selected)

  const nextUp = BADGES.filter((b) => !state.badges[b.id])
    .map((b) => {
      const [cur, max] = b.progress(state)
      return { b, cur, max, pct: max ? cur / max : 0 }
    })
    .filter((x) => x.pct > 0)
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 3)

  const showcase = [...earned].sort((a, b) => RARITY[b.rarity].rank - RARITY[a.rarity].rank)[0]
  const list = filter === 'all' ? BADGES : BADGES.filter((b) => b.category === filter)

  return (
    <div className="space-y-5">
      <BackHeader title="Achievement Hall" onBack={onBack} />

      {/* Showcase */}
      <div className="glass neon-border anim-fade-up relative overflow-hidden rounded-3xl p-5">
        <div className="flex items-center gap-4">
          <div className="relative">
            {showcase ? (
              <>
                <div className="light-rays opacity-70" style={{ width: 260, height: 260 }} />
                <BadgeIcon design={showcase.design} rarity={showcase.rarity} size={110} className="anim-float" />
              </>
            ) : (
              <BadgeIcon design={BADGES[0].design} size={110} locked />
            )}
          </div>
          <div className="relative flex-1">
            <div className="font-display text-[10px] font-bold tracking-[0.25em] text-amber-300">RAREST TROPHY</div>
            <div className="font-display text-xl font-black text-white">{showcase?.name ?? 'None yet'}</div>
            <div className="mt-1 font-display text-3xl font-black text-white">
              {earned.length}
              <span className="text-base text-slate-500">/{BADGES.length}</span>
            </div>
            <div className="text-xs text-slate-400">badges collected</div>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-5 gap-1.5">
          {Object.entries(RARITY).map(([k, r]) => {
            const total = BADGES.filter((b) => b.rarity === k).length
            const have = earned.filter((b) => b.rarity === k).length
            return (
              <div key={k} className="rounded-xl bg-black/25 py-2 text-center">
                <div className="font-display text-sm font-black" style={{ color: r.color }}>{have}/{total}</div>
                <div className="text-[8px] font-bold uppercase tracking-wider text-slate-500">{r.label}</div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Next up */}
      {nextUp.length > 0 && (
        <div className="glass anim-fade-up rounded-3xl p-5">
          <SectionTitle>Closest to unlocking</SectionTitle>
          <div className="space-y-3">
            {nextUp.map(({ b, cur, max, pct }) => (
              <button key={b.id} onClick={() => setSelected(b.id)} className="flex w-full items-center gap-3 text-left">
                <BadgeIcon design={b.design} rarity={b.rarity} size={48} locked glow={false} />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between text-sm">
                    <span className="truncate font-semibold text-white">{b.name}</span>
                    <span className="font-display text-xs text-slate-400">{cur}/{max}</span>
                  </div>
                  <div className="mt-1.5">
                    <ProgressBar pct={pct * 100} color={b.design.accent} color2={RARITY[b.rarity].color} height={6} />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {[['all', 'All'], ...Object.entries(CATEGORIES)].map(([k, label]) => (
          <button
            key={k}
            onClick={() => setFilter(k)}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === k ? 'border-cyan-400/50 bg-cyan-400/15 text-cyan-200' : 'border-white/10 text-slate-400'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-3">
        {list.map((b, i) => {
          const got = !!state.badges[b.id]
          const [cur, max] = b.progress(state)
          const rar = RARITY[b.rarity]
          return (
            <button
              key={b.id}
              onClick={() => setSelected(b.id)}
              className={`anim-fade-up relative flex flex-col items-center overflow-hidden rounded-2xl border p-3 pb-2.5 transition active:scale-95 ${got ? 'glass' : 'border-white/5 bg-black/25'}`}
              style={{ animationDelay: `${i * 30}ms`, ...(got && b.rarity !== 'common' ? { borderColor: `${rar.color}55` } : {}) }}
            >
              {got && <div className="absolute inset-x-0 top-0 h-0.5" style={{ background: `linear-gradient(90deg, transparent, ${rar.color}, transparent)` }} />}
              <BadgeIcon design={b.design} rarity={b.rarity} size={74} locked={!got} glow={got} />
              <div className={`mt-2 text-center text-[11px] font-semibold leading-tight ${got ? 'text-white' : 'text-slate-500'}`}>{b.name}</div>
              <div className="mt-0.5 text-[8.5px] font-bold uppercase tracking-widest" style={{ color: got ? rar.color : '#475569' }}>{rar.label}</div>
              {!got && (
                <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/5">
                  <div className="h-full rounded-full bg-slate-500" style={{ width: `${(cur / max) * 100}%` }} />
                </div>
              )}
            </button>
          )
        })}
      </div>

      <Sheet open={!!sel} onClose={() => setSelected(null)} accent={sel?.design.accent}>
        {sel &&
          (() => {
            const got = state.badges[sel.id]
            const [cur, max] = sel.progress(state)
            const rar = RARITY[sel.rarity]
            return (
              <div className="flex flex-col items-center pb-4 text-center">
                <div className="relative my-4">
                  {got && <div className="light-rays" />}
                  <BadgeIcon design={sel.design} rarity={sel.rarity} size={180} locked={!got} className="anim-pop" />
                </div>
                <span className="rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.3em]" style={{ color: rar.color, background: `${rar.color}1f` }}>
                  {rar.label} · {CATEGORIES[sel.category]}
                </span>
                <h3 className="mt-2 font-display text-2xl font-black text-white">{sel.name}</h3>
                <p className="mt-2 text-slate-300">{sel.description}</p>
                {got ? (
                  <div className="mt-4 rounded-full bg-white/5 px-4 py-2 text-xs text-slate-400">Earned on {got}</div>
                ) : (
                  <div className="mt-4 w-full">
                    <div className="mb-1.5 flex justify-between text-xs text-slate-400">
                      <span>Progress</span>
                      <span className="font-display">{cur}/{max}</span>
                    </div>
                    <ProgressBar pct={(cur / max) * 100} color={sel.design.accent} color2={rar.color} />
                  </div>
                )}
              </div>
            )
          })()}
      </Sheet>
    </div>
  )
}
