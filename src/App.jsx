import { useCallback, useEffect, useState } from 'react'
import { BarChart3, Dumbbell, Flame, Home as HomeIcon, ListChecks, Lock, Mountain, User, Zap } from 'lucide-react'
import { useGame } from './game/useGame'
import { useReminders } from './game/useReminders'
import { sfx } from './game/sound'
import Onboarding from './screens/Onboarding'
import Home from './screens/Home'
import Quests from './screens/Quests'
import Journey from './screens/Journey'
import Stats from './screens/Stats'
import Me from './screens/Me'
import Hall from './screens/Hall'
import Journal from './screens/Journal'
import Wisdom from './screens/Wisdom'
import Learn from './screens/Learn'
import Train from './screens/Train'
import SosMode from './components/SosMode'
import CheckInSheet from './components/CheckInSheet'
import EventModal from './components/EventModal'
import RelapseScreen from './components/RelapseScreen'
import { Toasts } from './components/ui'

const TABS = [
  { id: 'home', label: 'Home', icon: HomeIcon },
  { id: 'quests', label: 'Quests', icon: ListChecks },
  { id: 'journey', label: 'Climb', icon: Mountain },
  { id: 'train', label: 'Train', icon: Dumbbell },
  { id: 'stats', label: 'Stats', icon: BarChart3 },
  { id: 'me', label: 'Me', icon: User },
]
const SUBVIEWS = { hall: 'me', journal: 'me', wisdom: 'me', learn: 'me' }

export default function App() {
  const game = useGame()
  const { state, actions, events, popEvent, rank } = game
  const [view, setView] = useState('home')
  const [sosOpen, setSosOpen] = useState(false)
  const [checkInOpen, setCheckInOpen] = useState(false)
  const [journalUnlocked, setJournalUnlocked] = useState(false)
  const [toasts, setToasts] = useState([])

  const toast = useCallback((t) => {
    const id = Math.random().toString(36).slice(2)
    setToasts((x) => [...x, { ...t, id }])
    setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), 7000)
  }, [])
  useReminders(game, toast)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [view])

  const toggleQuest = (id) => {
    if (state.sound) sfx.tick()
    actions.toggleQuest(id)
  }

  const event = events[0]
  const overlays = (
    <>
      {event?.type === 'relapse' ? (
        <RelapseScreen
          event={event}
          level={state.level}
          faith={state.faith}
          onDone={(r) => {
            actions.resolveRelapse(r)
            popEvent()
          }}
        />
      ) : (
        <EventModal event={event} onClose={popEvent} soundOn={state.sound} />
      )}
      <Toasts items={toasts} onDismiss={(id) => setToasts((x) => x.filter((y) => y.id !== id))} />
    </>
  )

  if (!state.started) {
    return (
      <>
        <Onboarding onStart={actions.startJourney} />
        {overlays}
      </>
    )
  }

  const activeTab = SUBVIEWS[view] ?? view
  const back = () => setView('me')

  return (
    <div className="relative z-10 mx-auto min-h-screen max-w-md">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/5 bg-[#070a1a]/80 px-5 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <div className="whitespace-nowrap font-display text-base font-black tracking-wider sm:text-lg">
            <span className="text-gradient">CONTROL</span> <span className="text-white">QUEST</span>
          </div>
          <div className="flex items-center gap-2">
            {state.hardLock && (
              <span className="flex items-center rounded-full border border-cyan-400/40 bg-cyan-400/10 p-1.5 text-cyan-300" title="Hard Lock active">
                <Lock size={13} />
              </span>
            )}
            <div className="flex items-center gap-1 rounded-full border border-orange-400/30 bg-orange-500/10 px-2.5 py-1 text-xs font-bold text-orange-300">
              <Flame size={14} className={state.streak ? 'anim-flicker' : ''} /> {state.streak}
            </div>
            <button
              onClick={() => setSosOpen(true)}
              className="flex items-center gap-1 rounded-full bg-gradient-to-r from-pink-600 to-purple-600 px-2.5 py-1 text-xs font-bold text-white shadow-lg shadow-pink-500/30"
              aria-label="I have an urge"
            >
              <Zap size={14} fill="currentColor" /> SOS
            </button>
          </div>
        </div>
        <div className="mt-2.5 flex items-center gap-2">
          <span className="rounded-md bg-amber-400/15 px-1.5 py-0.5 font-display text-[10px] font-bold text-amber-300">RANK {rank.rank} · {rank.title.toUpperCase()}</span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/5">
            <div className="h-full rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-orange-500 transition-[width] duration-700" style={{ width: `${rank.pct}%` }} />
          </div>
          <span className="text-[10px] font-semibold text-slate-500">{state.xp} XP</span>
        </div>
      </header>

      <main key={view} className="px-5 pb-32 pt-5">
        {view === 'home' && <Home game={game} actions={actions} onUrge={() => setSosOpen(true)} onCheckIn={() => setCheckInOpen(true)} goTo={setView} />}
        {view === 'quests' && <Quests game={game} onToggle={toggleQuest} actions={actions} />}
        {view === 'journey' && <Journey game={game} />}
        {view === 'stats' && <Stats game={game} />}
        {view === 'train' && <Train game={game} actions={actions} />}
        {view === 'me' && <Me game={game} actions={actions} go={setView} journalUnlocked={journalUnlocked} />}
        {view === 'hall' && <Hall game={game} onBack={back} />}
        {view === 'journal' && <Journal game={game} actions={actions} unlocked={journalUnlocked} setUnlocked={setJournalUnlocked} onBack={back} />}
        {view === 'wisdom' && <Wisdom onBack={back} />}
        {view === 'learn' && <Learn game={game} actions={actions} onBack={back} />}
      </main>

      {/* Bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="glass flex items-center justify-around rounded-3xl px-2 py-2">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id
            return (
              <button
                key={id}
                onClick={() => setView(id)}
                className={`relative flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-2 text-[10px] font-semibold transition ${
                  active ? 'text-cyan-300' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {active && <span className="absolute inset-0 rounded-2xl bg-cyan-400/10" />}
                <Icon size={20} className="relative" style={active ? { filter: 'drop-shadow(0 0 6px #22d3ee)' } : undefined} />
                <span className="relative">{label}</span>
                {id === 'quests' && game.questsDone.length < game.quests.length && <span className="absolute right-[22%] top-1.5 h-2 w-2 rounded-full bg-pink-500" />}
                {id === 'train' && game.training.kegelToday < 3 && <span className="absolute right-[22%] top-1.5 h-2 w-2 rounded-full bg-cyan-400" />}
              </button>
            )
          })}
        </div>
      </nav>

      <SosMode
        open={sosOpen}
        onClose={() => setSosOpen(false)}
        onResult={actions.recordUrge}
        reasons={state.reasons}
        partner={state.partner}
        hardLock={state.hardLock}
        streak={state.streak}
        soundOn={state.sound}
        faith={state.faith}
      />
      <CheckInSheet open={checkInOpen} onClose={() => setCheckInOpen(false)} onSubmit={actions.checkIn} level={state.level} hardLock={state.hardLock && state.level === 5} />
      {overlays}
    </div>
  )
}
