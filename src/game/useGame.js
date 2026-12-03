import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { LEVELS, MAX_LEVEL, contentById, masteryInfo, rankTitle } from '../data/levels'
import { BADGES } from '../data/badges'
import { getDailyQuests, ALL_QUESTS_BONUS_XP } from '../data/quests'
import { BOSSES, bossById, pickBosses } from '../data/bosses'
import { dateKey, shiftDays, weekStart, weekDays, hashPin } from './dates'
import { WATCHES, watchWindow, watchStreak, fullDayStreak } from './watches'
import { KEGEL_GOAL, MOVES, kegelLevel, mountain, trainingSummary, exerciseMinutes } from './training'

export { dateKey, shiftDays } from './dates'

const STORAGE_KEY = 'control-quest-v1'

export const XP = { move: 20, kegelSet: 10, kegelGoal: 15, campUp: 100, mastery: 200, focusBonus: 10, watch: 20, checkIn: 50, success: 30, belowLevel: 25, urge: 30, levelUp: 150, journal: 15, reflect: 20 }
export const XP_PER_RANK = 250

const DEFAULT_REMINDERS = { enabled: false, morning: '08:00', evening: '21:30', streak: true, danger: true }

const DEFAULT_STATE = {
  version: 2,
  started: false,
  name: '',
  startedAt: null,
  startLevel: 0,
  level: 0,
  maxLevel: 0,
  progressDays: 0,
  streak: 0,
  bestStreak: 0,
  xp: 0,
  cleanDays: 0,
  hardcoreDays: 0,
  overLevelDays: 0,
  history: [], // { date, masturbated, content, outcome, level, mood, xp, triggers? }
  questLog: {},
  questBonus: {},
  questsCompleted: 0,
  urgesDefeated: 0,
  urgesTotal: 0,
  urgeLog: [], // { ts, date, hour, won }
  badges: {},
  reasons: [],
  // relapse
  slips: 0,
  lastSlip: null,
  triggerLog: [], // { date, triggers: [] }
  // journal
  journal: {}, // { [date]: { today, trigger, proud, locked } }
  journalPin: null,
  // weekly bosses
  bossWeek: null, // { week, ids }
  bossTicks: {}, // { [week]: { [id]: [dates] } }
  bossClaims: {}, // { [week]: [ids] }
  bossesDefeated: 0,
  // day watches (morning / evening streaks)
  watchLog: { morning: {}, evening: {} }, // { [type]: { [date]: 'held' | 'slip' } }
  watchBest: { morning: 0, evening: 0 },
  // clean mode lock
  hardLock: false,
  hardLockSince: null,
  lockBreaks: 0,
  // settings
  reminders: DEFAULT_REMINDERS,
  reminderLog: {},
  sound: true,
  partner: { name: '', phone: '' },
  dayOffset: 0,
  // faith / worldview (drives verses vs. quotes)
  faith: null,
  // mastery (levels after Clean Mode)
  masteryBest: -1,
  // productive focus sessions
  focus: null, // active: { startedAt, minutes, task }
  focusLog: [], // { date, minutes, task }
  // "How it works" chapters read
  learnRead: [],
  // body training
  kegelLog: {}, // { [date]: setsCompleted }
  exerciseLog: {}, // { [date]: [{ type, minutes }] }
  movesLog: {}, // { [date]: { squat, toetap, butterfly } } completed routines
  trainBest: { kegel: 0, exercise: 0, camp: 0, alt: 0, moves: {} },
}

const realToday = (offset) => shiftDays(dateKey(), offset || 0)

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_STATE
    const parsed = JSON.parse(raw)
    return {
      ...DEFAULT_STATE,
      ...parsed,
      reminders: { ...DEFAULT_REMINDERS, ...(parsed.reminders ?? {}) },
      partner: { ...DEFAULT_STATE.partner, ...(parsed.partner ?? {}) },
      watchLog: { morning: {}, evening: {}, ...(parsed.watchLog ?? {}) },
      watchBest: { morning: 0, evening: 0, ...(parsed.watchBest ?? {}) },
      trainBest: { ...DEFAULT_STATE.trainBest, ...(parsed.trainBest ?? {}) },
    }
  } catch {
    return DEFAULT_STATE
  }
}

function awardBadges(s, today, events) {
  const badges = { ...s.badges }
  let changed = false
  for (const b of BADGES) {
    if (!badges[b.id] && b.check(s)) {
      badges[b.id] = today
      changed = true
      events.push({ type: 'badge', badgeId: b.id })
    }
  }
  return changed ? { ...s, badges } : s
}

// ---------- derived helpers ----------
export function rankFromXp(xp) {
  const rank = Math.floor(xp / XP_PER_RANK) + 1
  const into = xp % XP_PER_RANK
  return { rank, into, pct: (into / XP_PER_RANK) * 100 }
}

export function levelProgress(s) {
  const lvl = LEVELS[s.level]
  if (s.level >= MAX_LEVEL) return { pct: 100, done: s.cleanDays, need: null }
  const pct = Math.min(100, (s.progressDays / lvl.daysToAdvance) * 100)
  return { pct, done: s.progressDays, need: lvl.daysToAdvance }
}

export function meters(s) {
  const cur = LEVELS[s.level]
  const next = LEVELS[Math.min(s.level + 1, MAX_LEVEL)]
  const f = s.level >= MAX_LEVEL ? 0 : levelProgress(s).pct / 100
  return {
    intensity: Math.round(cur.intensity + (next.intensity - cur.intensity) * f * 0.6),
    control: Math.round(cur.control + (next.control - cur.control) * f * 0.6),
  }
}

// Hour of day when urges happen most often (needs urges on 2+ different days)
export function dangerHour(s) {
  // counts distinct days per hour, so one long session doesn't fake a pattern
  const days = {}
  for (const u of s.urgeLog ?? []) (days[u.hour] ??= new Set()).add(u.date)
  const best = Object.entries(days).sort((a, b) => b[1].size - a[1].size)[0]
  return best && best[1].size >= 2 ? Number(best[0]) : null
}

export function getSuggestion(s, checkedToday) {
  const lvl = LEVELS[s.level]
  const last = s.history[s.history.length - 1]
  const left = s.level < MAX_LEVEL ? lvl.daysToAdvance - s.progressDays : 0
  const dh = dangerHour(s)

  if (s.history.length === 0) {
    return { tone: 'info', title: 'Your first night', text: 'Complete today’s quests and check in tonight. Honesty is the first power-up.' }
  }
  if (last?.outcome === 'slip') {
    return {
      tone: 'care',
      title: 'Restart with wisdom',
      text: 'Follow your 48-hour recovery plan: phone out of the bedroom, one workout, one honest conversation. Your journey is still alive.',
    }
  }
  if (s.hardLock && s.level === MAX_LEVEL) {
    return { tone: 'hype', title: 'Hard Lock active 🔒', text: `${s.cleanDays} clean days sealed. Any content now counts as a lock breach — stay vigilant.` }
  }
  if (s.level <= 1 && s.hardcoreDays >= 3) {
    return {
      tone: 'tip',
      title: 'Time to step down',
      text: `You’ve been on hardcore for ${s.hardcoreDays} days. Try switching to Softcore today and practice control — it counts as progress.`,
    }
  }
  if (s.level >= 2 && s.overLevelDays >= 2) {
    return {
      tone: 'tip',
      title: 'Hold your ground',
      text: `Content has been above “${lvl.short}” for ${s.overLevelDays} days. Your streak is alive — bring intensity back down today to keep unlocking.`,
    }
  }
  if (dh !== null && !checkedToday) {
    const h12 = `${((dh + 11) % 12) + 1} ${dh < 12 ? 'AM' : 'PM'}`
    return { tone: 'tip', title: `Danger zone: around ${h12}`, text: 'Most of your urges hit around this time. Plan something active or social for that hour today.' }
  }
  if (s.level < MAX_LEVEL && left <= 2 && left > 0) {
    return {
      tone: 'hype',
      title: `${left} day${left > 1 ? 's' : ''} to unlock ${LEVELS[s.level + 1].name}!`,
      text: 'You’re right at the gate. Stay sharp tonight — this is where champions are made.',
    }
  }
  if (s.level === 0) {
    return { tone: 'tip', title: 'First target: Resistance', text: 'Don’t worry about content yet. Just get through today without masturbating — that unlocks Level 2.' }
  }
  if (s.level < MAX_LEVEL && !checkedToday) {
    const next = LEVELS[s.level + 1]
    return { tone: 'tip', title: 'Play one level ahead', text: `Practicing ${next.short.toLowerCase()} today earns bonus XP and makes the next stage feel easy.` }
  }
  if (s.level === MAX_LEVEL) {
    return { tone: 'hype', title: 'Guard the castle', text: 'Consider activating Hard Lock to make Clean Mode stricter and protect your progress.' }
  }
  return { tone: 'info', title: 'Keep the momentum', text: `${left} more clean day${left === 1 ? '' : 's'} to reach ${LEVELS[s.level + 1].name}.` }
}

function bossContext(s, week) {
  const days = new Set(weekDays(week))
  return {
    week: s.history.filter((h) => days.has(h.date)),
    urgesWon: (s.urgeLog ?? []).filter((u) => u.won && days.has(u.date)).length,
    morningHeld: [...days].filter((d) => s.watchLog?.morning?.[d] === 'held').length,
    eveningHeld: [...days].filter((d) => s.watchLog?.evening?.[d] === 'held').length,
    questsDone: [...days].reduce((a, d) => a + (s.questLog[d]?.length ?? 0), 0),
    journalCount: [...days].filter((d) => {
      const j = s.journal[d]
      return j && (j.today || j.trigger || j.proud)
    }).length,
  }
}

export function bossProgress(s, id, week) {
  const b = bossById(id)
  if (!b) return 0
  if (b.manual) return Math.min(s.bossTicks[week]?.[id]?.length ?? 0, b.target)
  return Math.min(b.progress(bossContext(s, week)), b.target)
}

// ---------- hook ----------
export function useGame() {
  const [state, setState] = useState(load)
  const [events, setEvents] = useState([])
  const stateRef = useRef(state)
  stateRef.current = state

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const today = realToday(state.dayOffset)

  // re-render every minute so watch windows open/close on time
  const [clock, setClock] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setClock(new Date()), 60000)
    return () => clearInterval(id)
  }, [])
  const week = weekStart(today)

  const update = useCallback((fn) => {
    const ev = []
    const prev = stateRef.current
    const t = realToday(prev.dayOffset)
    let next = fn(prev, t, ev)
    if (next === prev) return
    next = awardBadges(next, t, ev)
    stateRef.current = next
    setState(next)
    if (ev.length) setEvents((e) => [...e, ...ev])
  }, [])

  // Assign this week's bosses once per week
  useEffect(() => {
    if (state.started && state.bossWeek?.week !== week) {
      update((s) => ({ ...s, bossWeek: { week, ids: pickBosses(week, s.level) } }))
    }
  }, [state.started, state.bossWeek?.week, week, update])

  const startJourney = useCallback(
    ({ name, level, faith }) =>
      update((s, t) => ({
        ...DEFAULT_STATE,
        sound: s.sound,
        faith: faith ?? null,
        started: true,
        name: name.trim(),
        startedAt: t,
        startLevel: level,
        level,
        maxLevel: level,
      })),
    [update],
  )

  const checkIn = useCallback(
    ({ masturbated, content, mood }) =>
      update((s, t, ev) => {
        if (s.history.some((h) => h.date === t)) return s
        const lvl = LEVELS[s.level]
        const c = contentById(content)
        const noM = !masturbated
        const withinLevel = c.intensity <= lvl.maxIntensity
        const lockActive = s.hardLock && s.level === MAX_LEVEL
        const breach = lockActive && (c.intensity > 0 || masturbated)
        const success = noM && (s.level === 0 || withinLevel)
        const belowLevel = noM && c.intensity < lvl.maxIntensity

        let outcome = 'hold'
        let progressDays = s.progressDays
        if (success) {
          outcome = 'success'
          progressDays += 1
        } else if (!noM) {
          outcome = 'slip'
          progressDays = 0
        }

        let xpGain = XP.checkIn + (success ? XP.success : 0) + (belowLevel ? XP.belowLevel : 0)
        const streak = noM ? s.streak + 1 : 0
        let level = s.level
        let cleanDays = s.level === MAX_LEVEL ? (success ? s.cleanDays + 1 : breach ? 0 : s.cleanDays) : s.cleanDays

        // Mastery levels (7–12) after Clean Mode
        let masteryBest = s.masteryBest ?? -1
        if (s.level === MAX_LEVEL) {
          const before = masteryInfo(s.cleanDays).tier
          const after = masteryInfo(cleanDays).tier
          if (after > before) {
            xpGain += XP.mastery
            ev.push({ type: 'mastery', tier: after })
            masteryBest = Math.max(masteryBest, after)
          }
        }

        if (success && level < MAX_LEVEL && progressDays >= lvl.daysToAdvance) {
          level += 1
          progressDays = 0
          xpGain += XP.levelUp
          ev.push({ type: 'levelup', from: s.level, to: level })
        }

        const entry = { date: t, masturbated, content, outcome, level: s.level, mood: mood ?? null, xp: xpGain }
        if (outcome === 'slip') ev.unshift({ type: 'relapse', entry, hardLock: lockActive })
        else if (breach) ev.unshift({ type: 'breach', entry, streak })
        else ev.unshift({ type: 'checkin', entry, streak, progressDays, levelAfter: level, belowLevel })

        return {
          ...s,
          history: [...s.history, entry],
          streak,
          bestStreak: Math.max(s.bestStreak, streak),
          progressDays,
          level,
          maxLevel: Math.max(s.maxLevel, level),
          cleanDays,
          masteryBest,
          xp: s.xp + xpGain,
          hardcoreDays: c.id === 'hardcore' ? s.hardcoreDays + 1 : 0,
          overLevelDays: withinLevel ? 0 : s.overLevelDays + 1,
          slips: s.slips + (outcome === 'slip' ? 1 : 0),
          lastSlip: outcome === 'slip' ? t : s.lastSlip,
          lockBreaks: s.lockBreaks + (breach ? 1 : 0),
        }
      }),
    [update],
  )

  // Relapse follow-up: store triggers and apply the recovery choice
  const resolveRelapse = useCallback(
    ({ date, triggers, choice }) =>
      update((s) => {
        let { level, progressDays, hardLock } = s
        if (choice === 'drop' && level > 0) {
          level -= 1
          progressDays = Math.ceil(LEVELS[level].daysToAdvance * 0.6)
          hardLock = false
        }
        return {
          ...s,
          level,
          progressDays,
          hardLock,
          xp: s.xp + XP.reflect,
          history: s.history.map((h) => (h.date === date ? { ...h, triggers, recovery: choice } : h)),
          triggerLog: [...s.triggerLog, { date, triggers }],
        }
      }),
    [update],
  )

  const toggleQuest = useCallback(
    (questId) =>
      update((s, t, ev) => {
        const done = s.questLog[t] ?? []
        const quests = getDailyQuests(s.level, t)
        const quest = quests.find((q) => q.id === questId)
        if (!quest) return s
        const isDone = done.includes(questId)
        const nextDone = isDone ? done.filter((id) => id !== questId) : [...done, questId]
        let xp = s.xp + (isDone ? -quest.xp : quest.xp)
        let questBonus = s.questBonus
        if (!isDone && nextDone.length === quests.length && !s.questBonus[t]) {
          xp += ALL_QUESTS_BONUS_XP
          questBonus = { ...s.questBonus, [t]: true }
          ev.push({ type: 'allquests' })
        }
        return {
          ...s,
          xp: Math.max(0, xp),
          questBonus,
          questLog: { ...s.questLog, [t]: nextDone },
          questsCompleted: Math.max(0, s.questsCompleted + (isDone ? -1 : 1)),
        }
      }),
    [update],
  )

  const recordUrge = useCallback(
    (won, extra = {}) =>
      update((s, t) => ({
        ...s,
        urgesTotal: s.urgesTotal + 1,
        urgesDefeated: s.urgesDefeated + (won ? 1 : 0),
        // extra: { before, after } urge strength 1–10
        urgeLog: [...s.urgeLog, { ts: Date.now(), date: t, hour: new Date().getHours(), won, ...extra }],
        xp: s.xp + (won ? XP.urge : 0),
      })),
    [update],
  )

  // ---- day watches ----
  // Only loggable inside the watch's own time window (checked against the real clock).
  const logWatch = useCallback(
    (type, held) =>
      update((s, t, ev) => {
        const win = watchWindow(type, t)
        if (!WATCHES[type] || !win.open) return s
        const log = s.watchLog[type] ?? {}
        if (log[win.date]) return s
        const nextLog = { ...log, [win.date]: held ? 'held' : 'slip' }
        const streak = watchStreak(nextLog, win.date)
        const watchLog = { ...s.watchLog, [type]: nextLog }
        ev.push({ type: 'watch', watch: type, held, streak })
        return {
          ...s,
          watchLog,
          watchBest: { ...s.watchBest, [type]: Math.max(s.watchBest[type] ?? 0, streak) },
          xp: s.xp + (held ? XP.watch : 0),
        }
      }),
    [update],
  )

  // ---- body training: pelvic floor + exercise + consistency mountain ----
  // Recompute bests after a training change and queue camp events
  const withTraining = (prev, next, t, ev) => {
    const sum = trainingSummary(next, t)
    const before = mountain(prev, t)
    const after = mountain(next, t)
    const best = prev.trainBest ?? DEFAULT_STATE.trainBest
    let xp = next.xp
    if (after.bestCampIdx > (best.camp ?? 0)) {
      ev.push({ type: 'camp', campIdx: after.bestCampIdx, alt: after.alt })
      xp += XP.campUp
    } else if (after.campIdx > before.campIdx) {
      ev.push({ type: 'camp', campIdx: after.campIdx, alt: after.alt, again: true })
    }
    return {
      ...next,
      xp,
      trainBest: {
        kegel: Math.max(best.kegel ?? 0, sum.kegelBest),
        exercise: Math.max(best.exercise ?? 0, sum.exerciseBest),
        camp: Math.max(best.camp ?? 0, after.bestCampIdx),
        alt: Math.max(best.alt ?? 0, after.best),
        moves: Object.fromEntries(MOVES.map((m) => [m.id, Math.max(best.moves?.[m.id] ?? 0, sum.moves[m.id].best)])),
      },
    }
  }

  // Called by the guided session only when the full set has been completed
  const logKegelSet = useCallback(
    () =>
      update((s, t, ev) => {
        const sets = (s.kegelLog?.[t] ?? 0) + 1
        const totalBefore = Object.values(s.kegelLog ?? {}).reduce((a, n) => a + n, 0)
        const lvBefore = kegelLevel(totalBefore).level
        const lvAfter = kegelLevel(totalBefore + 1)
        let xp = sets <= KEGEL_GOAL ? XP.kegelSet : 0
        if (sets === KEGEL_GOAL) xp += XP.kegelGoal
        if (lvAfter.level > lvBefore) ev.push({ type: 'kegelLevel', level: lvAfter })
        const next = { ...s, xp: s.xp + xp, kegelLog: { ...(s.kegelLog ?? {}), [t]: sets } }
        return withTraining(s, next, t, ev)
      }),
    [update],
  )

  // Called by the guided routine only when it has been fully completed
  const logMove = useCallback(
    (id) =>
      update((s, t, ev) => {
        if (!MOVES.some((m) => m.id === id)) return s
        const day = s.movesLog?.[t] ?? {}
        const n = (day[id] ?? 0) + 1
        const next = {
          ...s,
          xp: s.xp + (n === 1 ? XP.move : 0),
          movesLog: { ...(s.movesLog ?? {}), [t]: { ...day, [id]: n } },
        }
        return withTraining(s, next, t, ev)
      }),
    [update],
  )

  const logExercise = useCallback(
    (type, minutes) =>
      update((s, t, ev) => {
        const m = Math.max(1, Math.min(300, Math.round(minutes)))
        const doneBefore = exerciseMinutes(s, t)
        // 1 XP per 2 minutes, at most 50 XP from exercise per day
        const xp = Math.max(0, Math.min(Math.floor((doneBefore + m) / 2), 50) - Math.min(Math.floor(doneBefore / 2), 50))
        const list = [...(s.exerciseLog?.[t] ?? []), { type, minutes: m }]
        const next = { ...s, xp: s.xp + xp, exerciseLog: { ...(s.exerciseLog ?? {}), [t]: list } }
        return withTraining(s, next, t, ev)
      }),
    [update],
  )

  // ---- focus sessions (productive XP) ----
  const startFocus = useCallback(
    (minutes, task) => update((s) => (s.focus ? s : { ...s, focus: { startedAt: Date.now(), minutes, task: (task || '').trim().slice(0, 60) } })),
    [update],
  )
  const cancelFocus = useCallback(() => update((s) => (s.focus ? { ...s, focus: null } : s)), [update])
  // Only claimable once the full time has really passed
  const completeFocus = useCallback(
    () =>
      update((s, t, ev) => {
        const f = s.focus
        if (!f || Date.now() < f.startedAt + f.minutes * 60000) return s
        const xp = f.minutes + XP.focusBonus
        ev.push({ type: 'focus', minutes: f.minutes, xp, task: f.task })
        return { ...s, focus: null, xp: s.xp + xp, focusLog: [...(s.focusLog ?? []), { date: t, minutes: f.minutes, task: f.task }] }
      }),
    [update],
  )

  const setFaith = useCallback((faith) => update((s) => ({ ...s, faith })), [update])
  const markLearned = useCallback(
    (id) => update((s) => ((s.learnRead ?? []).includes(id) ? s : { ...s, learnRead: [...(s.learnRead ?? []), id], xp: s.xp + 10 })),
    [update],
  )

  // ---- journal ----
  const saveJournal = useCallback(
    (fields) =>
      update((s, t) => {
        const prev = s.journal[t] ?? {}
        const hasText = fields.today || fields.trigger || fields.proud
        const firstSave = hasText && !prev.xpGiven
        return {
          ...s,
          xp: s.xp + (firstSave ? XP.journal : 0),
          journal: { ...s.journal, [t]: { ...prev, ...fields, xpGiven: prev.xpGiven || firstSave } },
        }
      }),
    [update],
  )
  const toggleJournalLock = useCallback(
    (date) =>
      update((s) => ({ ...s, journal: { ...s.journal, [date]: { ...s.journal[date], locked: !s.journal[date]?.locked } } })),
    [update],
  )
  const setJournalPin = useCallback((pin) => update((s) => ({ ...s, journalPin: pin ? hashPin(pin) : null })), [update])

  // ---- bosses ----
  const tickBoss = useCallback(
    (id) =>
      update((s, t) => {
        const w = weekStart(t)
        const ticks = s.bossTicks[w]?.[id] ?? []
        const next = ticks.includes(t) ? ticks.filter((d) => d !== t) : [...ticks, t]
        return { ...s, bossTicks: { ...s.bossTicks, [w]: { ...(s.bossTicks[w] ?? {}), [id]: next } } }
      }),
    [update],
  )
  const claimBoss = useCallback(
    (id) =>
      update((s, t, ev) => {
        const w = weekStart(t)
        const b = bossById(id)
        if (!b || (s.bossClaims[w] ?? []).includes(id) || bossProgress(s, id, w) < b.target) return s
        ev.push({ type: 'boss', bossId: id })
        return {
          ...s,
          xp: s.xp + b.xp,
          bossesDefeated: s.bossesDefeated + 1,
          bossClaims: { ...s.bossClaims, [w]: [...(s.bossClaims[w] ?? []), id] },
        }
      }),
    [update],
  )

  // ---- hard lock ----
  const setHardLock = useCallback(
    (on) =>
      update((s, t) => {
        if (on && s.level !== MAX_LEVEL) return s
        return { ...s, hardLock: on, hardLockSince: on ? t : s.hardLockSince }
      }),
    [update],
  )

  const setSettings = useCallback((patch) => update((s) => ({ ...s, ...patch })), [update])
  const markReminder = useCallback(
    (type, date) => update((s) => ({ ...s, reminderLog: { ...s.reminderLog, [type]: date } })),
    [update],
  )
  const rename = useCallback((name) => update((s) => ({ ...s, name })), [update])
  const setReasons = useCallback((reasons) => update((s) => ({ ...s, reasons })), [update])
  const resetAll = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    stateRef.current = DEFAULT_STATE
    setState(DEFAULT_STATE)
    setEvents([])
  }, [])
  const timeTravel = useCallback(() => update((s) => ({ ...s, dayOffset: s.dayOffset + 1 })), [update])
  const popEvent = useCallback(() => setEvents((e) => e.slice(1)), [])

  const derived = useMemo(() => {
    const checkedToday = state.history.some((h) => h.date === today)
    const bossIds = state.bossWeek?.week === week ? state.bossWeek.ids : pickBosses(week, state.level)
    const claimed = state.bossClaims[week] ?? []
    return {
      today,
      week,
      checkedToday,
      todayEntry: state.history.find((h) => h.date === today) ?? null,
      quests: getDailyQuests(state.level, today),
      questsDone: state.questLog[today] ?? [],
      rank: { ...rankFromXp(state.xp), title: rankTitle(rankFromXp(state.xp).rank) },
      mastery: masteryInfo(state.cleanDays),
      focusToday: (state.focusLog ?? []).filter((f) => f.date === today).reduce((a, f) => a + f.minutes, 0),
      progress: levelProgress(state),
      meters: meters(state),
      suggestion: getSuggestion(state, checkedToday),
      bosses: bossIds
        .map((id) => BOSSES.find((b) => b.id === id))
        .filter(Boolean)
        .map((b) => ({
          ...b,
          value: bossProgress(state, b.id, week),
          claimed: claimed.includes(b.id),
          tickedToday: (state.bossTicks[week]?.[b.id] ?? []).includes(today),
        })),
      dangerHour: dangerHour(state),
      watches: Object.values(WATCHES).map((w) => {
        const win = watchWindow(w.key, today, clock)
        const log = state.watchLog[w.key] ?? {}
        return {
          ...w,
          window: win,
          logged: log[win.date] ?? null,
          streak: watchStreak(log, win.open ? win.date : today),
          best: state.watchBest[w.key] ?? 0,
          recent: Array.from({ length: 7 }, (_, i) => {
            const d = shiftDays(today, i - 6)
            return { date: d, v: log[d] ?? null }
          }),
        }
      }),
      fullDayStreak: fullDayStreak(state, today),
      training: { ...trainingSummary(state, today), mountain: mountain(state, today), kegelToday: state.kegelLog?.[today] ?? 0, exerciseToday: exerciseMinutes(state, today), exerciseList: state.exerciseLog?.[today] ?? [] },
    }
  }, [state, today, week, clock])

  return {
    state,
    ...derived,
    events,
    popEvent,
    actions: {
      startJourney,
      checkIn,
      resolveRelapse,
      toggleQuest,
      recordUrge,
      logWatch,
      logKegelSet,
      logMove,
      logExercise,
      startFocus,
      cancelFocus,
      completeFocus,
      setFaith,
      markLearned,
      saveJournal,
      toggleJournalLock,
      setJournalPin,
      tickBoss,
      claimBoss,
      setHardLock,
      setSettings,
      markReminder,
      rename,
      setReasons,
      resetAll,
      timeTravel,
    },
  }
}
