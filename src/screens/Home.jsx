import { Award, BarChart3, BookOpen, Brain, ChevronRight, Eye, Flame, Lightbulb, Moon, ShieldCheck, Skull, Sparkles, Swords, Target, Trophy, Zap, HeartHandshake } from 'lucide-react'
import Avatar, { avatarTitle } from '../components/Avatar'
import { WisdomCard } from './Wisdom'
import { HardLockCard } from './Me'
import { tipOfTheDay } from '../data/wisdom'
import DayWatches from '../components/DayWatches'
import FocusForge from '../components/FocusForge'
import { VerseCard, FaithPicker } from '../components/FaithCard'
import { verseOfTheDay } from '../data/faith'
import { useState } from 'react'
import { LEVELS, MAX_LEVEL, contentById } from '../data/levels'
import { BADGES } from '../data/badges'
import { quoteOfTheDay } from '../data/quotes'
import BadgeIcon from '../components/BadgeIcon'
import { Meter, ProgressBar, SectionTitle } from '../components/ui'

const TONES = {
  info: { icon: Lightbulb, color: '#38bdf8' },
  tip: { icon: Target, color: '#a855f7' },
  hype: { icon: Sparkles, color: '#fbbf24' },
  care: { icon: HeartHandshake, color: '#f472b6' },
}

export default function Home({ game, actions, onUrge, onCheckIn, goTo }) {
  const [tipOpen, setTipOpen] = useState(false)
  const [faithOpen, setFaithOpen] = useState(false)
  const { training, mastery, focusToday, bosses, watches, fullDayStreak, state, meters, progress, suggestion, quests, questsDone, checkedToday, todayEntry, today } = game
  const lvl = LEVELS[state.level]
  const next = LEVELS[Math.min(state.level + 1, MAX_LEVEL)]
  const tone = TONES[suggestion.tone] ?? TONES.info
  const ToneIcon = tone.icon
  const earned = BADGES.filter((b) => state.badges[b.id]).sort((a, b) => (state.badges[b.id] > state.badges[a.id] ? 1 : -1))
  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="space-y-5">
      {/* Greeting + quote */}
      <div className="anim-fade-up">
        <p className="text-sm text-slate-400">
          {greet}, <span className="font-semibold text-white">{state.name || 'Hero'}</span>
        </p>
        <p className="mt-1.5 text-[15px] font-medium italic leading-snug text-slate-200">“{quoteOfTheDay(today)}”</p>
      </div>

      {/* Current level hero card */}
      <button
        onClick={() => goTo('journey')}
        className="glass neon-border anim-fade-up relative block w-full overflow-hidden rounded-3xl p-5 text-left"
        style={{ animationDelay: '60ms' }}
      >
        <div
          className="absolute -right-16 -top-16 h-56 w-56 rounded-full blur-3xl"
          style={{ background: lvl.color, opacity: 0.18 }}
        />
        <div className="relative flex items-center gap-4">
          <div className="relative shrink-0">
            <Avatar level={state.level} size={104} className="anim-float" />
            <div className="absolute -bottom-1 -right-3">
              <BadgeIcon design={lvl.design} size={46} glow={false} rarity={state.level >= 4 ? 'legendary' : 'rare'} />
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-display text-[10px] font-bold tracking-[0.25em]" style={{ color: lvl.color }}>
              {lvl.tag} · {avatarTitle(state.level).toUpperCase()}
            </div>
            <div className="font-display text-2xl font-black leading-tight text-white">{lvl.name}</div>
            <div className="mt-1 text-xs text-slate-400">{lvl.content}</div>
          </div>
          <ChevronRight className="shrink-0 text-slate-500" size={20} />
        </div>

        <div className="relative mt-4">
          {state.level < MAX_LEVEL ? (
            <>
              <div className="mb-1.5 flex justify-between text-xs">
                <span className="text-slate-400">
                  Next: <span className="font-semibold text-white">{next.name}</span>
                </span>
                <span className="font-display font-bold text-cyan-300">
                  {progress.done}/{progress.need} days
                </span>
              </div>
              <ProgressBar pct={progress.pct} color={lvl.color} color2={next.color} height={10} />
              <p className="mt-2 text-[11px] text-slate-500">🎯 {lvl.goal}</p>
            </>
          ) : mastery.next ? (
            <>
              <div className="mb-1.5 flex justify-between text-xs">
                <span className="text-slate-400">
                  {mastery.current ? <span className="font-semibold" style={{ color: mastery.current.color }}>{mastery.current.tag} {mastery.current.name} · </span> : null}
                  Next: <span className="font-semibold text-white">{mastery.next.tag} {mastery.next.name}</span>
                </span>
                <span className="font-display font-bold text-cyan-300">{state.cleanDays}/{mastery.next.days}</span>
              </div>
              <ProgressBar pct={mastery.pct} color={mastery.current?.color ?? lvl.color} color2={mastery.next.color} height={10} />
              <p className="mt-2 text-[11px] text-slate-500">💎 Mastery: stack clean days in Clean Mode to climb to Level 12.</p>
            </>
          ) : (
            <div className="rounded-xl bg-pink-400/10 p-3 text-center text-sm text-pink-200">
              🕊️ LEVEL 12 · Free Soul — {state.cleanDays} clean days. You are free.
            </div>
          )}
        </div>
      </button>

      {/* Verse / quote of the day */}
      {state.faith ? (
        <VerseCard faith={state.faith} verse={verseOfTheDay(state.faith, today)} compact className="anim-fade-up" />
      ) : (
        <button onClick={() => setFaithOpen(true)} className="anim-fade-up w-full rounded-3xl border border-purple-400/30 bg-purple-500/10 p-4 text-left">
          <div className="text-[10px] font-bold uppercase tracking-widest text-purple-300">New · Faith & inspiration</div>
          <div className="mt-1 font-semibold text-white">Get a daily verse from your religion</div>
          <div className="text-xs text-slate-400">Or motivational quotes if you’re not religious. Tap to choose.</div>
        </button>
      )}
      <FaithPicker open={faithOpen} value={state.faith} onClose={() => setFaithOpen(false)} onPick={actions.setFaith} />

      {/* Meters */}
      <div className="glass anim-fade-up space-y-4 rounded-3xl p-5" style={{ animationDelay: '120ms' }}>
        <Meter label="Porn Intensity" icon={Eye} value={meters.intensity} from="#f97316" to="#ef4444" invert />
        <Meter label="Self Control" icon={ShieldCheck} value={meters.control} from="#22d3ee" to="#4ade80" />
      </div>

      {/* Quick tiles */}
      <div className="anim-fade-up grid grid-cols-5 gap-2" style={{ animationDelay: '150ms' }}>
        {[
          { id: 'stats', label: 'Stats', icon: BarChart3, color: '#22d3ee' },
          { id: 'journal', label: 'Journal', icon: BookOpen, color: '#f472b6' },
          { id: 'hall', label: 'Trophies', icon: Award, color: '#fbbf24' },
          { id: 'wisdom', label: 'Wisdom', icon: Lightbulb, color: '#a78bfa' },
          { id: 'learn', label: 'Learn', icon: Brain, color: '#4ade80' },
        ].map(({ id, label, icon: Icon, color }) => (
          <button key={id} onClick={() => goTo(id)} className="glass flex flex-col items-center gap-1.5 rounded-2xl py-3 transition active:scale-95">
            <span className="rounded-xl p-2" style={{ background: `${color}1f`, color }}>
              <Icon size={18} />
            </span>
            <span className="text-[10px] font-semibold text-slate-300">{label}</span>
          </button>
        ))}
      </div>

      {/* Stats */}
      <div className="anim-fade-up grid grid-cols-3 gap-3" style={{ animationDelay: '180ms' }}>
        <Stat icon={Flame} color="#fb923c" value={state.streak} label="Day streak" glow={state.streak > 0} />
        <Stat icon={Trophy} color="#fbbf24" value={state.bestStreak} label="Best streak" />
        <Stat icon={Swords} color="#f472b6" value={state.urgesDefeated} label="Urges beaten" />
      </div>

      <DayWatches watches={watches} fullDayStreak={fullDayStreak} onLog={actions.logWatch} />

      <button onClick={() => goTo('train')} className="glass anim-fade-up block w-full rounded-3xl p-4 text-left">
        <div className="flex items-center justify-between">
          <span className="font-display text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Train today</span>
          <span className="text-xs font-semibold text-sky-300">🧗 {training.mountain.alt.toLocaleString()} m · {training.mountain.camp.name}</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="col-span-2 flex items-center justify-between rounded-2xl bg-white/5 px-3 py-2 text-xs">
            <span className="text-slate-400">🦋 Pelvic moves</span>
            <span className="font-semibold text-white">
              {Object.values(training.moves).filter((m) => m.today > 0).length}/3 · 🏋️🔥{training.moves.squat.streak} 🦶🔥{training.moves.toetap.streak} 🦋🔥{training.moves.butterfly.streak}
            </span>
          </div>
          <div className={`rounded-2xl p-3 ${training.kegelToday >= 3 ? 'bg-cyan-400/15' : 'bg-white/5'}`}>
            <div className="text-xs text-slate-400">🎯 Pelvic floor</div>
            <div className="font-display text-lg font-black text-white">{Math.min(training.kegelToday, 3)}/3 <span className="text-xs font-semibold text-cyan-300">🔥{training.kegelStreak}</span></div>
          </div>
          <div className={`rounded-2xl p-3 ${training.exerciseToday >= 15 ? 'bg-orange-400/15' : 'bg-white/5'}`}>
            <div className="text-xs text-slate-400">💪 Exercise</div>
            <div className="font-display text-lg font-black text-white">{training.exerciseToday}/15m <span className="text-xs font-semibold text-orange-300">🔥{training.exerciseStreak}</span></div>
          </div>
        </div>
      </button>

      <FocusForge focus={state.focus} focusToday={focusToday} onStart={actions.startFocus} onCancel={actions.cancelFocus} onComplete={actions.completeFocus} />

      {/* Smart suggestion */}
      <div
        className="anim-fade-up relative overflow-hidden rounded-3xl border p-4"
        style={{
          animationDelay: '240ms',
          borderColor: `${tone.color}40`,
          background: `linear-gradient(135deg, ${tone.color}1f, transparent 70%)`,
        }}
      >
        <div className="flex gap-3">
          <div className="h-fit rounded-xl p-2" style={{ background: `${tone.color}26`, color: tone.color }}>
            <ToneIcon size={20} />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest" style={{ color: tone.color }}>
              Smart coach
            </div>
            <div className="mt-0.5 font-semibold text-white">{suggestion.title}</div>
            <p className="mt-1 text-sm leading-relaxed text-slate-300">{suggestion.text}</p>
          </div>
        </div>
      </div>

      {state.level === MAX_LEVEL && <HardLockCard state={state} actions={actions} />}

      {/* Urge button */}
      <button
        onClick={onUrge}
        className="anim-urge anim-fade-up relative w-full overflow-hidden rounded-3xl py-6 text-center transition active:scale-[0.98]"
        style={{
          animationDelay: '300ms',
          background: 'linear-gradient(135deg, #be185d, #7c3aed 60%, #4338ca)',
        }}
      >
        <div className="shimmer absolute inset-0" />
        <div className="relative flex items-center justify-center gap-3">
          <Zap size={28} className="text-yellow-300" fill="currentColor" />
          <div className="text-left">
            <div className="font-display text-xl font-black tracking-wider text-white">I HAVE AN URGE</div>
            <div className="text-xs text-pink-100/80">Open SOS mode · +30 XP when you win</div>
          </div>
        </div>
      </button>

      {/* Nightly check-in */}
      <div className="glass anim-fade-up rounded-3xl p-5" style={{ animationDelay: '360ms' }}>
        {checkedToday ? (
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-emerald-400/15 p-3 text-emerald-300">
              <Moon size={24} />
            </div>
            <div className="flex-1">
              <div className="font-semibold text-white">Tonight’s check-in done ✓</div>
              <div className="text-xs text-slate-400">
                {todayEntry.masturbated ? 'Slip logged — honesty keeps you in the game.' : 'No masturbation today. '}
                {' '}Content: {contentById(todayEntry.content).label}. Come back tomorrow night.
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-4">
              <div className="rounded-2xl bg-indigo-400/15 p-3 text-indigo-300">
                <Moon size={24} />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-white">Nightly Check-in</div>
                <div className="text-xs text-slate-400">2 quick questions · updates your level & streak</div>
              </div>
            </div>
            <button
              onClick={onCheckIn}
              className="btn-primary mt-4 w-full rounded-2xl py-3.5 font-display text-sm font-bold tracking-wider text-white transition active:scale-[0.98]"
            >
              CHECK IN NOW
            </button>
          </div>
        )}
      </div>

      {/* Wisdom of the day */}
      <WisdomCard w={tipOfTheDay(today)} compact open={tipOpen} onToggle={() => setTipOpen(!tipOpen)} />

      {/* Boss preview */}
      <button onClick={() => goTo('quests')} className="glass anim-fade-up block w-full rounded-3xl p-5 text-left">
        <SectionTitle right={<Skull size={16} className="text-pink-400" />}>Weekly bosses</SectionTitle>
        <div className="space-y-3">
          {bosses.map((b) => (
            <div key={b.id} className="flex items-center gap-3">
              <span className="text-2xl">{b.icon}</span>
              <div className="min-w-0 flex-1">
                <div className="flex justify-between text-xs">
                  <span className="truncate font-semibold text-white">{b.name}</span>
                  <span className={b.claimed ? 'text-emerald-300' : 'text-slate-400'}>{b.claimed ? 'Defeated' : `${b.value}/${b.target}`}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/5">
                  <div className="h-full rounded-full" style={{ width: `${(b.value / b.target) * 100}%`, background: b.color }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </button>

      {/* Quests preview */}
      <button onClick={() => goTo('quests')} className="glass anim-fade-up block w-full rounded-3xl p-5 text-left" style={{ animationDelay: '420ms' }}>
        <SectionTitle right={<span className="text-xs font-semibold text-cyan-300">{questsDone.length}/{quests.length} done</span>}>
          Today’s quests
        </SectionTitle>
        <div className="space-y-2">
          {quests.slice(0, 3).map((q) => {
            const done = questsDone.includes(q.id)
            return (
              <div key={q.id} className={`flex items-center gap-3 text-sm ${done ? 'text-slate-500 line-through' : 'text-slate-200'}`}>
                <span className="text-lg">{done ? '✅' : q.icon}</span>
                <span className="flex-1 truncate">{q.text}</span>
                <span className="text-[11px] font-bold text-amber-300">+{q.xp}</span>
              </div>
            )
          })}
        </div>
        <div className="mt-3 flex items-center justify-end gap-1 text-xs font-semibold text-cyan-300">
          Open quest log <ChevronRight size={14} />
        </div>
      </button>

      {/* Badges preview */}
      <button onClick={() => goTo('hall')} className="glass anim-fade-up block w-full rounded-3xl p-5 text-left" style={{ animationDelay: '480ms' }}>
        <SectionTitle right={<span className="text-xs font-semibold text-amber-300">{earned.length}/{BADGES.length}</span>}>
          Badge collection
        </SectionTitle>
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {earned.length === 0 && <p className="text-sm text-slate-500">Your first badges are waiting…</p>}
          {earned.slice(0, 6).map((b) => (
            <BadgeIcon key={b.id} design={b.design} rarity={b.rarity} size={58} glow={false} />
          ))}
        </div>
      </button>
    </div>
  )
}

function Stat({ icon: Icon, color, value, label, glow }) {
  return (
    <div className="glass relative overflow-hidden rounded-2xl p-3 text-center">
      {glow && <div className="absolute inset-x-0 -top-6 mx-auto h-12 w-12 rounded-full blur-xl" style={{ background: color, opacity: 0.5 }} />}
      <Icon size={20} className={`relative mx-auto ${glow ? 'anim-flicker' : ''}`} style={{ color }} />
      <div className="relative mt-1 font-display text-2xl font-black text-white">{value}</div>
      <div className="relative text-[10px] uppercase tracking-wider text-slate-400">{label}</div>
    </div>
  )
}
