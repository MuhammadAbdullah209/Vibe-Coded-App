import { shiftDays } from './dates'

// ================= Pelvic floor (Kegel) program =================
// Each set is a guided routine. Daily goal = 3 sets (the commonly recommended routine).
export const KEGEL_GOAL = 3

// Program levels unlock by total completed sets
export const KEGEL_LEVELS = [
  { level: 1, name: 'Beginner', at: 0, hold: 3, relax: 3, reps: 10, flicks: 0, color: '#4ade80' },
  { level: 2, name: 'Builder', at: 21, hold: 5, relax: 5, reps: 10, flicks: 0, color: '#22d3ee' },
  { level: 3, name: 'Strong', at: 63, hold: 8, relax: 8, reps: 10, flicks: 10, color: '#a78bfa' },
  { level: 4, name: 'Master', at: 126, hold: 10, relax: 10, reps: 12, flicks: 15, color: '#fbbf24' },
]

export function kegelLevel(totalSets = 0) {
  let cur = KEGEL_LEVELS[0]
  for (const l of KEGEL_LEVELS) if (totalSets >= l.at) cur = l
  const next = KEGEL_LEVELS.find((l) => l.at > totalSets) ?? null
  return { ...cur, next, toNext: next ? next.at - totalSets : 0 }
}

// Seconds a full set takes
export const setSeconds = (l) => l.reps * (l.hold + l.relax) + l.flicks * 2

export const KEGEL_GUIDE = [
  { title: 'Find the right muscles', text: 'They are the muscles you would use to stop the flow of urine or hold in gas. Use the “stop the flow” test only once to identify them — never as a regular exercise.' },
  { title: 'Squeeze and lift', text: 'Tighten those muscles and lift them up and in. Your stomach, buttocks and thighs stay relaxed.' },
  { title: 'Keep breathing', text: 'Never hold your breath. Breathe slowly and normally through every squeeze.' },
  { title: 'Relax fully', text: 'Letting go completely between squeezes is as important as the squeeze itself.' },
  { title: 'Be consistent', text: 'Three short sets a day, every day. Most people notice better control within weeks of steady practice.' },
]

export const KEGEL_BENEFITS = 'A strong pelvic floor supports bladder and bowel control and core stability, and many men find it improves sexual control and stamina. Stop if you feel pain and talk to a doctor or pelvic-floor physiotherapist if you have any pelvic condition.'

// ================= Exercise =================
export const EXERCISE_GOAL = 15 // minutes per day to count for the streak

export const EXERCISE_TYPES = [
  { id: 'gym', label: 'Gym', icon: '🏋️' },
  { id: 'run', label: 'Run', icon: '🏃' },
  { id: 'walk', label: 'Walk', icon: '🚶' },
  { id: 'home', label: 'Home workout', icon: '💪' },
  { id: 'sport', label: 'Sport', icon: '⚽' },
  { id: 'cycle', label: 'Cycling', icon: '🚴' },
  { id: 'swim', label: 'Swim', icon: '🏊' },
  { id: 'yoga', label: 'Yoga / stretch', icon: '🧘' },
]
export const exerciseType = (id) => EXERCISE_TYPES.find((t) => t.id === id) ?? EXERCISE_TYPES[3]

// ================= Day helpers =================
export const kegelSets = (s, d) => s.kegelLog?.[d] ?? 0
export const kegelDone = (s, d) => kegelSets(s, d) >= KEGEL_GOAL
export const exerciseMinutes = (s, d) => (s.exerciseLog?.[d] ?? []).reduce((a, e) => a + e.minutes, 0)
export const exerciseDone = (s, d) => exerciseMinutes(s, d) >= EXERCISE_GOAL

// Consecutive days where test(day) is true, counting today only if it already passed the test
export function dayStreak(test, today) {
  let d = test(today) ? today : shiftDays(today, -1)
  let n = 0
  while (test(d) && n < 5000) {
    n++
    d = shiftDays(d, -1)
  }
  return n
}

export function bestRun(dates, test) {
  let best = 0
  for (const d of dates) {
    if (!test(d) || test(shiftDays(d, -1))) continue
    let n = 0
    let x = d
    while (test(x)) {
      n++
      x = shiftDays(x, 1)
    }
    best = Math.max(best, n)
  }
  return best
}

// ================= Consistency Mountain =================
// Every pelvic-goal day climbs 100 m, every exercise-goal day 100 m, both on the same day +50 m bonus.
// A past day with neither costs 150 m — consistency is the whole point.
export const SUMMIT = 8848
export const CAMPS = [
  { id: 'base', name: 'Base Camp', alt: 0, icon: '⛺' },
  { id: 'camp1', name: 'Camp I', alt: 1000, icon: '🚩' },
  { id: 'camp2', name: 'Camp II', alt: 2500, icon: '🚩' },
  { id: 'camp3', name: 'Camp III', alt: 4500, icon: '🚩' },
  { id: 'camp4', name: 'Death Zone', alt: 7000, icon: '❄️' },
  { id: 'summit', name: 'Summit', alt: SUMMIT, icon: '🏔️' },
]
export const CLIMB = { kegel: 100, exercise: 100, both: 50, miss: 150 }

export function campIndex(alt) {
  let i = 0
  CAMPS.forEach((c, j) => {
    if (alt >= c.alt) i = j
  })
  return i
}

export function mountain(s, today) {
  const dates = [...Object.keys(s.kegelLog ?? {}), ...Object.keys(s.exerciseLog ?? {})].sort()
  const start = dates[0]
  let alt = 0
  let best = 0
  let summits = 0
  if (start) {
    for (let d = start; d <= today; d = shiftDays(d, 1)) {
      const k = kegelDone(s, d)
      const e = exerciseDone(s, d)
      if (k) alt += CLIMB.kegel
      if (e) alt += CLIMB.exercise
      if (k && e) alt += CLIMB.both
      if (!k && !e && d < today) alt = Math.max(0, alt - CLIMB.miss)
      if (alt >= SUMMIT) {
        summits++
        alt = SUMMIT
      }
      best = Math.max(best, alt)
    }
  }
  const ci = campIndex(alt)
  const next = CAMPS[ci + 1] ?? null
  return {
    alt,
    best,
    camp: CAMPS[ci],
    campIdx: ci,
    bestCampIdx: campIndex(best),
    next,
    pct: next ? ((alt - CAMPS[ci].alt) / (next.alt - CAMPS[ci].alt)) * 100 : 100,
    summited: best >= SUMMIT,
  }
}

export function trainingSummary(s, today) {
  const kDates = Object.keys(s.kegelLog ?? {})
  const eDates = Object.keys(s.exerciseLog ?? {})
  return {
    kegelStreak: dayStreak((d) => kegelDone(s, d), today),
    kegelBest: bestRun(kDates, (d) => kegelDone(s, d)),
    exerciseStreak: dayStreak((d) => exerciseDone(s, d), today),
    exerciseBest: bestRun(eDates, (d) => exerciseDone(s, d)),
    totalSets: Object.values(s.kegelLog ?? {}).reduce((a, n) => a + n, 0),
    totalMinutes: Object.values(s.exerciseLog ?? {}).flat().reduce((a, e) => a + e.minutes, 0),
  }
}
