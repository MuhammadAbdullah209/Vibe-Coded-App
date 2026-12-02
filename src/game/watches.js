import { shiftDays } from './dates'

// Day Watches: every part of the day is its own streak, so control can't be
// "saved up" in the morning and spent at night (or the other way round).
// Each watch can ONLY be logged inside its own time window — no back-filling,
// no logging ahead of time.
export const WATCHES = {
  morning: {
    key: 'morning',
    label: 'Morning Watch',
    icon: '🌅',
    span: '5 AM → 6 PM',
    question: 'From waking up until now, did you stay in full control?',
    hint: 'No masturbation and no content above your stage today (5 AM – 6 PM).',
    from: 5,
    to: 18,
    color: '#fbbf24',
    color2: '#f97316',
  },
  evening: {
    key: 'evening',
    label: 'Evening Watch',
    icon: '🌙',
    span: '6 PM → bedtime',
    question: 'This evening, did you stay in full control?',
    hint: 'No masturbation and no content above your stage tonight.',
    from: 18,
    to: 4, // window runs past midnight until 4 AM
    color: '#818cf8',
    color2: '#a855f7',
  },
}

const fmtHour = (h) => `${((h + 11) % 12) + 1} ${h < 12 ? 'AM' : 'PM'}`

// Is the watch open right now? Returns the date it would be logged for.
export function watchWindow(type, today, now = new Date()) {
  const h = now.getHours()
  if (type === 'morning') {
    if (h >= 5 && h < 18) return { open: true, date: today }
    return { open: false, date: h < 5 ? today : shiftDays(today, 1), opensAt: fmtHour(5), closesAt: fmtHour(18), phase: h < 5 ? 'before' : 'after' }
  }
  if (h >= 18) return { open: true, date: today }
  if (h < 4) return { open: true, date: shiftDays(today, -1) }
  return { open: false, date: today, opensAt: fmtHour(18), closesAt: fmtHour(4), phase: 'before' }
}

// Consecutive "held" days ending today (if logged) or yesterday.
export function watchStreak(log = {}, today) {
  let d = log[today] ? today : shiftDays(today, -1)
  let n = 0
  while (log[d] === 'held') {
    n++
    d = shiftDays(d, -1)
  }
  return n
}

// A "Full-Day" = morning held + evening held + clean nightly check-in.
function fullDays(state) {
  const m = state.watchLog?.morning ?? {}
  const e = state.watchLog?.evening ?? {}
  return new Set(state.history.filter((h) => !h.masturbated && m[h.date] === 'held' && e[h.date] === 'held').map((h) => h.date))
}

export function fullDayStreak(state, today) {
  const set = fullDays(state)
  let d = set.has(today) ? today : shiftDays(today, -1)
  let n = 0
  while (set.has(d)) {
    n++
    d = shiftDays(d, -1)
  }
  return n
}

export function bestFullDayRun(state) {
  const dates = [...fullDays(state)].sort()
  let best = 0
  let run = 0
  let prev = null
  for (const d of dates) {
    run = prev && shiftDays(prev, 1) === d ? run + 1 : 1
    best = Math.max(best, run)
    prev = d
  }
  return best
}

export function watchStats(log = {}) {
  const vals = Object.values(log)
  const held = vals.filter((v) => v === 'held').length
  return { logged: vals.length, held, rate: vals.length ? Math.round((held / vals.length) * 100) : null }
}
