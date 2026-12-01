import { useEffect, useState } from 'react'
import { Eye, Lock, LockOpen, Save, ShieldCheck } from 'lucide-react'
import { hashPin, shortDate } from '../game/dates'
import { BackHeader, Sheet } from '../components/ui'

const FIELDS = [
  { key: 'today', label: 'How was today?', placeholder: 'Energy, mood, wins, struggles…', color: '#38bdf8' },
  { key: 'trigger', label: 'What triggered me?', placeholder: 'Times, places, feelings, apps…', color: '#f472b6' },
  { key: 'proud', label: 'What am I proud of today?', placeholder: 'Even small wins count.', color: '#fbbf24' },
]

export default function Journal({ game, actions, unlocked, setUnlocked, onBack }) {
  const { state, today } = game
  const entry = state.journal[today] ?? {}
  const [draft, setDraft] = useState({ today: entry.today ?? '', trigger: entry.trigger ?? '', proud: entry.proud ?? '' })
  const [saved, setSaved] = useState(false)
  const [pinSheet, setPinSheet] = useState(null) // 'set' | 'unlock'
  const [pin, setPin] = useState('')
  const [pinErr, setPinErr] = useState('')
  const [pendingLock, setPendingLock] = useState(null)

  useEffect(() => setSaved(false), [draft])

  const past = Object.entries(state.journal)
    .filter(([d, j]) => d !== today && (j.today || j.trigger || j.proud))
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))

  const save = () => {
    actions.saveJournal(draft)
    setSaved(true)
  }

  const requestLock = (date) => {
    if (!state.journalPin) {
      setPendingLock(date)
      setPin('')
      setPinErr('')
      setPinSheet('set')
      return
    }
    if (state.journal[date]?.locked && !unlocked) {
      setPin('')
      setPinErr('')
      setPinSheet('unlock')
      return
    }
    actions.toggleJournalLock(date)
  }

  const submitPin = () => {
    if (!/^\d{4}$/.test(pin)) return setPinErr('Use exactly 4 digits.')
    if (pinSheet === 'set') {
      actions.setJournalPin(pin)
      setUnlocked(true)
      if (pendingLock) actions.toggleJournalLock(pendingLock)
      setPendingLock(null)
      setPinSheet(null)
    } else {
      if (hashPin(pin) !== state.journalPin) return setPinErr('Wrong PIN.')
      setUnlocked(true)
      setPinSheet(null)
    }
  }

  return (
    <div className="space-y-5">
      <BackHeader
        title="Reflection Journal"
        onBack={onBack}
        right={
          state.journalPin && (
            <button
              onClick={() => (unlocked ? setUnlocked(false) : (setPin(''), setPinErr(''), setPinSheet('unlock')))}
              className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold ${unlocked ? 'bg-emerald-400/15 text-emerald-300' : 'bg-white/5 text-slate-400'}`}
            >
              {unlocked ? <LockOpen size={14} /> : <Lock size={14} />} {unlocked ? 'Unlocked' : 'Locked'}
            </button>
          )
        }
      />

      <div className="glass neon-border anim-fade-up rounded-3xl p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-display text-[10px] font-bold tracking-[0.25em] text-cyan-300">TODAY</div>
            <div className="font-semibold text-white">{shortDate(today)}</div>
          </div>
          <span className="rounded-full bg-amber-400/15 px-2.5 py-1 text-[10px] font-bold text-amber-300">+15 XP first entry</span>
        </div>
        <div className="mt-4 space-y-4">
          {FIELDS.map((f) => (
            <label key={f.key} className="block">
              <span className="mb-1.5 block text-sm font-semibold" style={{ color: f.color }}>{f.label}</span>
              <textarea
                value={draft[f.key]}
                onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value.slice(0, 1000) }))}
                rows={3}
                placeholder={f.placeholder}
                className="w-full resize-none rounded-2xl border border-white/10 bg-black/20 px-3.5 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-400/50"
              />
            </label>
          ))}
        </div>
        <button onClick={save} className="btn-primary mt-4 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 font-display text-sm font-bold tracking-wider text-white">
          <Save size={16} /> {saved ? 'SAVED ✓' : 'SAVE ENTRY'}
        </button>
      </div>

      <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-3 text-xs text-slate-400">
        <ShieldCheck size={14} className="mr-1 inline text-emerald-400" />
        Entries stay on this device. Lock an entry with a 4-digit PIN to hide it from anyone glancing at your screen.
      </div>

      <div className="space-y-3">
        {past.length === 0 && <p className="py-6 text-center text-sm text-slate-500">Past entries will appear here.</p>}
        {past.map(([date, j]) => {
          const hidden = j.locked && !unlocked
          return (
            <div key={date} className="glass anim-fade-up rounded-2xl p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-display text-xs font-bold tracking-wider text-slate-300">{shortDate(date)}</span>
                <button onClick={() => requestLock(date)} className="flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-[11px] text-slate-400 hover:text-white">
                  {j.locked ? <Lock size={12} /> : <LockOpen size={12} />} {j.locked ? 'Private' : 'Lock'}
                </button>
              </div>
              {hidden ? (
                <button onClick={() => (setPin(''), setPinErr(''), setPinSheet('unlock'))} className="flex w-full items-center justify-center gap-2 rounded-xl bg-black/30 py-6 text-sm text-slate-500">
                  <Eye size={16} /> Locked entry — tap to unlock
                </button>
              ) : (
                <div className="space-y-2 text-sm">
                  {FIELDS.map((f) =>
                    j[f.key] ? (
                      <div key={f.key}>
                        <div className="text-[10px] font-bold uppercase tracking-widest" style={{ color: f.color }}>{f.label}</div>
                        <p className="whitespace-pre-wrap text-slate-300">{j[f.key]}</p>
                      </div>
                    ) : null,
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      <Sheet open={!!pinSheet} onClose={() => setPinSheet(null)} title={pinSheet === 'set' ? 'Create journal PIN' : 'Enter journal PIN'} accent="#22d3ee">
        <p className="text-sm text-slate-400">
          {pinSheet === 'set' ? 'Choose a 4-digit PIN to lock private entries. Don’t forget it — it can’t be recovered.' : 'Unlock private entries for this session.'}
        </p>
        <input
          autoFocus
          inputMode="numeric"
          type="password"
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
          onKeyDown={(e) => e.key === 'Enter' && submitPin()}
          className="mt-4 w-full rounded-2xl border border-white/10 bg-white/5 py-4 text-center font-display text-3xl tracking-[0.6em] text-white outline-none focus:border-cyan-400/60"
          placeholder="••••"
        />
        {pinErr && <p className="mt-2 text-center text-sm text-pink-300">{pinErr}</p>}
        <button onClick={submitPin} className="btn-primary mb-2 mt-4 w-full rounded-2xl py-3.5 font-display font-bold tracking-wider text-white">
          {pinSheet === 'set' ? 'SET PIN & LOCK' : 'UNLOCK'}
        </button>
      </Sheet>
    </div>
  )
}
