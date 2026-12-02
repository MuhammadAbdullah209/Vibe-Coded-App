import { useState } from 'react'
import {
  Award, BellRing, BookOpen, Brain, Sparkles, ChevronRight, Download, FastForward, FileText, LifeBuoy, Lightbulb, Lock, Pencil, RotateCcw, Users, Volume2,
} from 'lucide-react'
import { LEVELS, MAX_LEVEL } from '../data/levels'
import { BADGES } from '../data/badges'
import { exportPdf } from '../game/pdf'
import { notificationsSupported, requestNotificationPermission } from '../game/useReminders'
import Avatar, { avatarTitle } from '../components/Avatar'
import { ProgressBar, SectionTitle, Sheet, Toggle } from '../components/ui'
import { FaithPicker } from '../components/FaithCard'
import { faithById } from '../data/faith'

export default function Me({ game, actions, go, journalUnlocked }) {
  const { state, rank, today, dangerHour } = game
  const lvl = LEVELS[state.level]
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(state.name)
  const [confirmReset, setConfirmReset] = useState(false)
  const [pdfSheet, setPdfSheet] = useState(false)
  const [withJournal, setWithJournal] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notifMsg, setNotifMsg] = useState('')
  const [faithOpen, setFaithOpen] = useState(false)
  const r = state.reminders
  const setR = (patch) => actions.setSettings({ reminders: { ...r, ...patch } })

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `control-quest-backup-${today}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const doPdf = async () => {
    setBusy(true)
    try {
      await exportPdf(state, today, { includeJournal: withJournal, includeLocked: journalUnlocked })
      setPdfSheet(false)
    } finally {
      setBusy(false)
    }
  }

  const toggleNotifications = async (on) => {
    if (!on) return setR({ enabled: false })
    if (!notificationsSupported()) {
      setNotifMsg('This browser doesn’t support system notifications — you’ll still get in-app reminders.')
      return setR({ enabled: false })
    }
    const p = await requestNotificationPermission()
    if (p === 'granted') {
      setNotifMsg('')
      setR({ enabled: true })
    } else {
      setNotifMsg('Permission was not granted. In-app reminders still work while the app is open.')
      setR({ enabled: false })
    }
  }

  return (
    <div className="space-y-5">
      {/* Avatar hero */}
      <div className="glass neon-border anim-fade-up relative overflow-hidden rounded-3xl p-5">
        <div className="absolute -top-20 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full blur-3xl" style={{ background: lvl.color, opacity: 0.25 }} />
        <div className="relative flex flex-col items-center text-center">
          <Avatar level={state.level} size={170} className="anim-float" />
          <div className="mt-1 font-display text-[10px] font-bold tracking-[0.3em]" style={{ color: lvl.color }}>
            {avatarTitle(state.level).toUpperCase()} · {lvl.name.toUpperCase()}
          </div>
          {editing ? (
            <div className="mt-2 flex w-full max-w-[240px] gap-2">
              <input value={name} autoFocus onChange={(e) => setName(e.target.value.slice(0, 20))} className="w-full rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-white outline-none" />
              <button onClick={() => { if (name.trim()) actions.rename(name.trim()); setEditing(false) }} className="rounded-lg bg-cyan-500 px-3 text-sm font-bold text-cyan-950">
                Save
              </button>
            </div>
          ) : (
            <button onClick={() => setEditing(true)} className="mt-1 flex items-center gap-2 font-display text-2xl font-black text-white">
              {state.name} <Pencil size={14} className="text-slate-500" />
            </button>
          )}
          <div className="mt-3 w-full">
            <div className="mb-1 flex justify-between text-xs">
              <span className="font-display font-bold text-amber-300">RANK {rank.rank} · {rank.title.toUpperCase()}</span>
              <span className="text-slate-500">{rank.into}/250 XP</span>
            </div>
            <ProgressBar pct={rank.pct} color="#fcd34d" color2="#f97316" />
          </div>
          <div className="mt-4 flex w-full justify-between">
            {LEVELS.map((l) => (
              <div key={l.key} className="flex flex-col items-center gap-1">
                <div
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: l.index <= state.level ? l.color : '#1e293b', boxShadow: l.index === state.level ? `0 0 10px ${l.color}` : undefined }}
                />
                <span className="text-[8px] text-slate-500">{l.index === MAX_LEVEL ? 'FIN' : `L${l.index + 1}`}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500">Your avatar evolves at every stage — from chained shadow to ascended guardian.</p>
        </div>
      </div>

      {/* Menu */}
      <div className="glass divide-y divide-white/5 overflow-hidden rounded-3xl">
        <MenuItem icon={Award} color="#fbbf24" label="Achievement Hall" sub={`${Object.keys(state.badges).length}/${BADGES.length} badges`} onClick={() => go('hall')} />
        <MenuItem icon={BookOpen} color="#f472b6" label="Reflection Journal" sub={`${Object.keys(state.journal).length} entries`} onClick={() => go('journal')} />
        <MenuItem icon={Lightbulb} color="#22d3ee" label="Wisdom Tips" sub="Dopamine, urges & rewiring" onClick={() => go('wisdom')} />
        <MenuItem icon={Brain} color="#4ade80" label="How It Works" sub={`The brain, the hidden cost & the spiritual side · ${(state.learnRead ?? []).length}/9 read`} onClick={() => go('learn')} />
        <MenuItem icon={Sparkles} color="#c084fc" label="Faith & inspiration" sub={state.faith ? `${faithById(state.faith).icon} ${faithById(state.faith).label}` : 'Not set — choose for daily verses'} onClick={() => setFaithOpen(true)} />
      </div>

      <FaithPicker open={faithOpen} value={state.faith} onClose={() => setFaithOpen(false)} onPick={actions.setFaith} />

      {state.level === MAX_LEVEL && <HardLockCard state={state} actions={actions} />}

      {/* Reminders */}
      <div className="glass overflow-hidden rounded-3xl">
        <div className="px-4 pt-4">
          <SectionTitle right={<BellRing size={16} className="text-slate-500" />}>Smart reminders</SectionTitle>
        </div>
        <div className="divide-y divide-white/5">
          <Toggle on={r.enabled} onChange={toggleNotifications} label="System notifications" sub="Phone/desktop alerts while the app is open in a tab" />
          {notifMsg && <p className="px-4 py-2 text-xs text-amber-200">{notifMsg}</p>}
          <TimeRow label="🌅 Morning motivation" value={r.morning} onChange={(v) => setR({ morning: v })} />
          <TimeRow label="🌙 Evening check-in" value={r.evening} onChange={(v) => setR({ evening: v })} />
          <Toggle on={r.streak} onChange={(v) => setR({ streak: v })} label="🔥 Streak protection" sub="“Don’t break your X-day streak” before your evening" />
          <Toggle
            on={r.danger}
            onChange={(v) => setR({ danger: v })}
            label="⚠️ Danger-hour alerts"
            sub={dangerHour !== null ? `Learned from your SOS use: urges peak around ${dangerHour}:00` : 'Learns your risky hours from SOS sessions'}
          />
        </div>
      </div>

      {/* Partner + reasons */}
      <PartnerCard partner={state.partner} onSave={(partner) => actions.setSettings({ partner })} />
      <ReasonsEditor reasons={state.reasons ?? []} onSave={actions.setReasons} />

      {/* Data */}
      <div className="glass divide-y divide-white/5 overflow-hidden rounded-3xl">
        <Toggle on={state.sound} onChange={(v) => actions.setSettings({ sound: v })} label={<span className="flex items-center gap-2"><Volume2 size={16} className="text-cyan-300" /> Sound effects</span>} />
        <MenuItem icon={FileText} color="#a78bfa" label="Export progress as PDF" sub="Stats, badges, history & journal" onClick={() => setPdfSheet(true)} />
        <MenuItem icon={Download} color="#38bdf8" label="Export backup (JSON)" sub="Raw data file" onClick={exportJson} />
        {import.meta.env.DEV && <MenuItem icon={FastForward} color="#c084fc" label="Dev: skip to next day" onClick={actions.timeTravel} />}
        <MenuItem icon={RotateCcw} color="#f87171" label="Reset journey" danger onClick={() => setConfirmReset(true)} />
      </div>

      <div className="rounded-3xl border border-pink-400/20 bg-pink-500/[0.06] p-5">
        <div className="flex items-center gap-2 font-semibold text-pink-200">
          <LifeBuoy size={18} /> You don’t have to do this alone
        </div>
        <p className="mt-2 text-sm text-slate-300">
          Control Quest is a motivation tool, not therapy. If compulsive use is hurting your life, mood or relationships, a doctor, counselor or
          support group can make a huge difference. Reaching out is a power move.
        </p>
      </div>
      <p className="pb-2 text-center text-[11px] text-slate-600">All data is stored privately in this browser only.</p>

      <Sheet open={pdfSheet} onClose={() => setPdfSheet(false)} title="Export PDF report" accent="#a78bfa">
        <p className="text-sm text-slate-400">Creates a private, styled PDF with your status, weekly & monthly summaries, badges and history.</p>
        <div className="mt-3 overflow-hidden rounded-2xl border border-white/10">
          <Toggle on={withJournal} onChange={setWithJournal} label="Include journal entries" sub={journalUnlocked ? 'Locked entries included (journal is unlocked)' : 'Locked entries are left out'} />
        </div>
        <button disabled={busy} onClick={doPdf} className="btn-primary mb-2 mt-4 w-full rounded-2xl py-3.5 font-display font-bold tracking-wider text-white disabled:opacity-50">
          {busy ? 'GENERATING…' : 'DOWNLOAD PDF'}
        </button>
      </Sheet>

      <Sheet open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset journey?" accent="#ef4444">
        <p className="text-sm text-slate-300">This permanently deletes your level, streaks, badges, journal and history from this device. It can’t be undone.</p>
        <div className="mt-5 grid grid-cols-2 gap-3 pb-2">
          <button onClick={() => setConfirmReset(false)} className="rounded-2xl bg-white/5 py-3 font-semibold text-slate-200">Cancel</button>
          <button onClick={() => { setConfirmReset(false); actions.resetAll() }} className="rounded-2xl bg-red-500 py-3 font-semibold text-white">Delete all</button>
        </div>
      </Sheet>
    </div>
  )
}

function MenuItem({ icon: Icon, color, label, sub, onClick, danger }) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-3 p-4 text-left hover:bg-white/[0.03]">
      <span className="rounded-xl p-2" style={{ background: `${color}1f`, color }}>
        <Icon size={18} />
      </span>
      <span className="flex-1">
        <span className={`block text-sm ${danger ? 'text-red-300' : 'text-slate-100'}`}>{label}</span>
        {sub && <span className="block text-xs text-slate-500">{sub}</span>}
      </span>
      {!danger && <ChevronRight size={16} className="text-slate-600" />}
    </button>
  )
}

function TimeRow({ label, value, onChange }) {
  return (
    <label className="flex items-center justify-between p-4">
      <span className="text-sm text-slate-200">{label}</span>
      <input
        type="time"
        value={value}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 font-display text-sm text-white outline-none [color-scheme:dark]"
      />
    </label>
  )
}

export function HardLockCard({ state, actions }) {
  const [sheet, setSheet] = useState(null)
  const [typed, setTyped] = useState('')
  const on = state.hardLock
  return (
    <div
      className="relative overflow-hidden rounded-3xl border p-5"
      style={{
        borderColor: on ? 'rgba(34,211,238,0.5)' : 'rgba(255,255,255,0.1)',
        background: on ? 'linear-gradient(135deg, rgba(34,211,238,0.15), rgba(10,14,36,0.8))' : 'rgba(255,255,255,0.03)',
        boxShadow: on ? '0 0 40px -12px #22d3ee' : undefined,
      }}
    >
      <div className="flex items-center gap-3">
        <div className={`rounded-2xl p-3 ${on ? 'bg-cyan-400/20 text-cyan-200' : 'bg-white/5 text-slate-300'}`}>
          <Lock size={22} />
        </div>
        <div className="flex-1">
          <div className="font-display text-sm font-black tracking-wider text-white">CLEAN MODE HARD LOCK</div>
          <div className="text-xs text-slate-400">{on ? `Active since ${state.hardLockSince} · ${state.lockBreaks} breaches total` : 'Seal your progress with stricter rules'}</div>
        </div>
      </div>
      <p className="mt-3 text-sm text-slate-300">
        {on
          ? 'Any content you log now triggers a strong warning and counts as a lock breach that resets your Clean Mode days.'
          : 'Once activated, the game becomes stricter: logging any content triggers strong warnings and resets your Clean Mode days.'}
      </p>
      <button
        onClick={() => { setTyped(''); setSheet(on ? 'off' : 'on') }}
        className={`mt-4 w-full rounded-2xl py-3 font-display text-sm font-bold tracking-wider ${on ? 'border border-white/10 text-slate-400' : 'btn-primary text-white'}`}
      >
        {on ? 'Deactivate Hard Lock' : 'ACTIVATE HARD LOCK'}
      </button>

      <Sheet open={!!sheet} onClose={() => setSheet(null)} title={sheet === 'on' ? 'Activate Hard Lock?' : 'Turn off Hard Lock?'} accent={sheet === 'on' ? '#22d3ee' : '#ef4444'}>
        {sheet === 'on' ? (
          <>
            <p className="text-sm text-slate-300">You’re committing to Clean Mode with no tolerance. Breaches reset your Clean Mode day count. You’ll earn the <b className="text-cyan-200">Sealed Vault</b> badge.</p>
            <button onClick={() => { actions.setHardLock(true); setSheet(null) }} className="btn-primary mb-2 mt-5 w-full rounded-2xl py-3.5 font-display font-bold tracking-wider text-white">
              🔒 SEAL IT
            </button>
          </>
        ) : (
          <>
            <p className="text-sm text-slate-300">
              ⚠️ Turning off the lock removes your strongest protection. If an urge is pushing you to do this, open SOS first. Type <b className="text-white">UNLOCK</b> to confirm.
            </p>
            <input value={typed} onChange={(e) => setTyped(e.target.value)} className="mt-4 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-center font-display tracking-widest text-white outline-none" placeholder="UNLOCK" />
            <button
              disabled={typed.trim().toUpperCase() !== 'UNLOCK'}
              onClick={() => { actions.setHardLock(false); setSheet(null) }}
              className="mb-2 mt-4 w-full rounded-2xl bg-red-500/80 py-3.5 font-semibold text-white disabled:opacity-30"
            >
              Turn off Hard Lock
            </button>
          </>
        )}
      </Sheet>
    </div>
  )
}

function PartnerCard({ partner, onSave }) {
  const [p, setP] = useState(partner)
  const [saved, setSaved] = useState(false)
  return (
    <div className="glass rounded-3xl p-5">
      <SectionTitle right={<Users size={16} className="text-slate-500" />}>Accountability partner</SectionTitle>
      <p className="mb-3 text-xs text-slate-400">Optional. Lets you call or text a trusted person straight from SOS mode. Stored only on this device.</p>
      <div className="grid gap-2">
        <input value={p.name} onChange={(e) => { setSaved(false); setP({ ...p, name: e.target.value.slice(0, 30) }) }} placeholder="Name" className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-300/50" />
        <input value={p.phone} inputMode="tel" onChange={(e) => { setSaved(false); setP({ ...p, phone: e.target.value.replace(/[^\d+\-\s()]/g, '').slice(0, 20) }) }} placeholder="Phone number" className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-300/50" />
      </div>
      <button onClick={() => { onSave({ name: p.name.trim(), phone: p.phone.trim() }); setSaved(true) }} className="mt-3 w-full rounded-xl bg-cyan-400/15 py-2.5 text-sm font-semibold text-cyan-200 hover:bg-cyan-400/25">
        {saved ? 'Saved ✓' : 'Save partner'}
      </button>
    </div>
  )
}

function ReasonsEditor({ reasons, onSave }) {
  const [draft, setDraft] = useState(() => [0, 1, 2].map((i) => reasons[i] ?? ''))
  const [saved, setSaved] = useState(false)
  return (
    <div className="glass rounded-3xl p-5">
      <SectionTitle>My reasons for control</SectionTitle>
      <p className="mb-3 text-xs text-slate-400">Shown (and read aloud) in SOS mode to remind you why you started.</p>
      <div className="space-y-2">
        {draft.map((r, i) => (
          <input
            key={i}
            value={r}
            onChange={(e) => { setSaved(false); setDraft((d) => d.map((x, j) => (j === i ? e.target.value.slice(0, 80) : x))) }}
            placeholder={['More energy & focus', 'Better relationships', 'Respect for myself'][i]}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-amber-300/50"
          />
        ))}
      </div>
      <button onClick={() => { onSave(draft.map((x) => x.trim()).filter(Boolean)); setSaved(true) }} className="mt-3 w-full rounded-xl bg-amber-400/15 py-2.5 text-sm font-semibold text-amber-200 hover:bg-amber-400/25">
        {saved ? 'Saved ✓' : 'Save reasons'}
      </button>
    </div>
  )
}
