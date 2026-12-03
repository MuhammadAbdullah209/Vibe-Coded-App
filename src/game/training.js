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

// Timeline of one guided Kegel set for GuidedSession
export function kegelPlan(l) {
  const plan = [{ secs: 3, title: 'Get ready', hint: 'Sit or lie comfortably. Breathe normally.', color: '#94a3b8' }]
  for (let i = 1; i <= l.reps; i++) {
    plan.push({ secs: l.hold, title: 'Squeeze & lift', hint: 'Tighten and lift. Keep breathing — belly, glutes and thighs relaxed.', color: '#22d3ee', tight: true, cue: true, step: `SQUEEZE ${i}/${l.reps}` })
    plan.push({ secs: l.relax, title: 'Relax fully', hint: 'Let go completely. Slow breath out.', color: '#a78bfa', step: `SQUEEZE ${i}/${l.reps}` })
  }
  for (let i = 1; i <= l.flicks; i++) {
    plan.push({ secs: 1, title: 'Quick squeeze', hint: 'Fast squeeze…', color: '#fbbf24', tight: true, cue: true, step: `QUICK FLICK ${i}/${l.flicks}` })
    plan.push({ secs: 1, title: 'Release', hint: '…and release.', color: '#a78bfa', step: `QUICK FLICK ${i}/${l.flicks}` })
  }
  return plan
}

// ================= Pelvic moves: squats, toe taps, butterfly =================
// One guided routine per move per day keeps that move's streak alive.
function reps(n, makePair) {
  const out = []
  for (let i = 1; i <= n; i++) out.push(...makePair(i, n))
  return out
}

export const MOVES = [
  {
    id: 'squat',
    name: 'Pelvic Squats',
    icon: '🏋️',
    color: '#f97316',
    focus: 'Strength · glutes, hips & pelvic floor',
    how: [
      'Stand with feet hip-width apart, toes slightly out.',
      'Breathe in and sit back slowly like into a chair — chest up, knees over toes. Let the pelvic floor relax on the way down.',
      'Breathe out and push through your heels to stand, gently lifting the pelvic floor as you rise.',
      'Go only as deep as feels comfortable. Hold a chair for balance if needed.',
    ],
    plan: () => [
      { secs: 5, title: 'Get ready', hint: 'Feet hip-width apart, toes slightly out, chest up.', color: '#94a3b8' },
      ...reps(12, (i, n) => [
        { secs: 3, title: 'Lower down', hint: 'Breathe in. Sit back slowly, knees over toes — let the pelvic floor soften.', color: '#a78bfa', step: `SQUAT ${i}/${n}` },
        { secs: 2, title: 'Rise & lift', hint: 'Breathe out. Push through your heels and gently lift the pelvic floor.', color: '#f97316', tight: true, cue: true, step: `SQUAT ${i}/${n}` },
      ]),
    ],
  },
  {
    id: 'toetap',
    name: 'Toe Taps',
    icon: '🦶',
    color: '#22d3ee',
    focus: 'Core control · deep abs & pelvic floor together',
    how: [
      'Lie on your back. Lift your legs so knees are bent at 90°, right above your hips (tabletop).',
      'Gently draw the belly button and pelvic floor in. Keep your lower back flat on the floor.',
      'Slowly lower one foot to tap the toes on the floor, then bring it back up.',
      'Alternate sides. Breathe out as the foot goes down. Move slowly — control is the exercise.',
    ],
    plan: () => [
      { secs: 6, title: 'Tabletop', hint: 'Lie on your back, knees bent at 90° over your hips. Draw belly and pelvic floor gently in.', color: '#94a3b8' },
      ...reps(20, (i, n) => [
        { secs: 3, title: i % 2 ? 'Tap right toes' : 'Tap left toes', hint: 'Breathe out and slowly lower the foot to the floor. Lower back stays flat.', color: '#22d3ee', tight: true, cue: true, step: `TAP ${i}/${n}` },
        { secs: 2, title: 'Back to tabletop', hint: 'Breathe in and bring the knee back above the hip.', color: '#a78bfa', step: `TAP ${i}/${n}` },
      ]),
    ],
  },
  {
    id: 'butterfly',
    name: 'Butterfly Stretch',
    icon: '🦋',
    color: '#c084fc',
    focus: 'Release · opens hips, relaxes a tight pelvic floor',
    how: [
      'Sit tall on the floor. Bring the soles of your feet together and let your knees fall out to the sides.',
      'Hold your ankles or feet. Keep your spine long — don’t force the knees down.',
      'Breathe slowly into your belly. On every exhale, let the pelvic floor soften and the knees sink a little.',
      'A healthy pelvic floor needs to relax as well as squeeze — this is the relaxing half.',
    ],
    plan: () => [
      { secs: 6, title: 'Get into position', hint: 'Sit tall, soles of the feet together, knees falling out to the sides.', color: '#94a3b8' },
      ...reps(3, (i, n) => [
        { secs: 30, title: 'Breathe & release', hint: 'Deep belly breaths. On each exhale let the pelvic floor soften and the knees sink gently.', color: '#c084fc', cue: true, step: `HOLD ${i}/${n}` },
        ...(i < n ? [{ secs: 10, title: 'Rest', hint: 'Straighten your legs and shake them out.', color: '#64748b', step: `HOLD ${i}/${n}` }] : []),
      ]),
    ],
  },
]
export const moveById = (id) => MOVES.find((m) => m.id === id)
export const planSeconds = (plan) => plan.reduce((a, p) => a + p.secs, 0)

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
export const moveDone = (s, id, d) => (s.movesLog?.[d]?.[id] ?? 0) >= 1
export const movesDoneCount = (s, d) => MOVES.filter((m) => moveDone(s, m.id, d)).length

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
// Every pelvic-goal day climbs 100 m, every exercise-goal day 100 m, both on the same day +50 m bonus,
// and each pelvic move (squats, toe taps, butterfly) +40 m. A past day with nothing costs 150 m.
export const SUMMIT = 8848
export const CAMPS = [
  { id: 'base', name: 'Base Camp', alt: 0, icon: '⛺' },
  { id: 'camp1', name: 'Camp I', alt: 1000, icon: '🚩' },
  { id: 'camp2', name: 'Camp II', alt: 2500, icon: '🚩' },
  { id: 'camp3', name: 'Camp III', alt: 4500, icon: '🚩' },
  { id: 'camp4', name: 'Death Zone', alt: 7000, icon: '❄️' },
  { id: 'summit', name: 'Summit', alt: SUMMIT, icon: '🏔️' },
]
export const CLIMB = { kegel: 100, exercise: 100, both: 50, move: 40, miss: 150 }

export function campIndex(alt) {
  let i = 0
  CAMPS.forEach((c, j) => {
    if (alt >= c.alt) i = j
  })
  return i
}

export function mountain(s, today) {
  const dates = [...Object.keys(s.kegelLog ?? {}), ...Object.keys(s.exerciseLog ?? {}), ...Object.keys(s.movesLog ?? {})].sort()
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
      const mv = movesDoneCount(s, d)
      alt += mv * CLIMB.move
      if (!k && !e && !mv && d < today) alt = Math.max(0, alt - CLIMB.miss)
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
    moves: Object.fromEntries(
      MOVES.map((m) => {
        const dates = Object.keys(s.movesLog ?? {})
        const test = (d) => moveDone(s, m.id, d)
        return [m.id, { streak: dayStreak(test, today), best: bestRun(dates, test), today: s.movesLog?.[today]?.[m.id] ?? 0, total: dates.filter(test).length }]
      }),
    ),
    totalSets: Object.values(s.kegelLog ?? {}).reduce((a, n) => a + n, 0),
    totalMinutes: Object.values(s.exerciseLog ?? {}).flat().reduce((a, e) => a + e.minutes, 0),
  }
}
