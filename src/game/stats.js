import { contentById } from '../data/levels'
import { shiftDays, weekStart, weekDays } from './dates'

// Streak value at each check-in, replayed from history
export function streakSeries(history) {
  let s = 0
  return history.map((h) => {
    s = h.masturbated ? 0 : s + 1
    return { date: h.date, value: s, slip: h.masturbated }
  })
}

// Last N weeks of data, oldest first
export function weeklySeries(state, today, n = 8) {
  const thisWeek = weekStart(today)
  const byDate = Object.fromEntries(state.history.map((h) => [h.date, h]))
  return Array.from({ length: n }, (_, i) => {
    const w = shiftDays(thisWeek, -7 * (n - 1 - i))
    const days = weekDays(w)
    const entries = days.map((d) => byDate[d]).filter(Boolean)
    const urges = state.urgeLog.filter((u) => u.date >= w && u.date <= days[6])
    const avg = entries.length ? entries.reduce((a, h) => a + contentById(h.content).intensity, 0) / entries.length : null
    return {
      week: w,
      label: `${Number(w.slice(5, 7))}/${Number(w.slice(8))}`,
      intensity: avg, // 0..4
      checkins: entries.length,
      clean: entries.filter((h) => !h.masturbated).length,
      slips: entries.filter((h) => h.masturbated).length,
      urgesFelt: urges.length,
      urgesWon: urges.filter((u) => u.won).length,
    }
  })
}

export function summary(state, from, to) {
  const inRange = (d) => d >= from && d <= to
  const entries = state.history.filter((h) => inRange(h.date))
  const urges = state.urgeLog.filter((u) => inRange(u.date))
  const quests = Object.entries(state.questLog)
    .filter(([d]) => inRange(d))
    .reduce((a, [, ids]) => a + ids.length, 0)
  const journal = Object.entries(state.journal).filter(([d, j]) => inRange(d) && (j.today || j.trigger || j.proud)).length
  const avg = entries.length ? entries.reduce((a, h) => a + contentById(h.content).intensity, 0) / entries.length : null
  const triggers = {}
  for (const t of state.triggerLog.filter((x) => inRange(x.date))) for (const k of t.triggers) triggers[k] = (triggers[k] ?? 0) + 1
  return {
    checkins: entries.length,
    clean: entries.filter((h) => !h.masturbated).length,
    slips: entries.filter((h) => h.masturbated).length,
    pornFree: entries.filter((h) => h.content === 'none').length,
    avgIntensity: avg,
    urgesFelt: urges.length,
    urgesWon: urges.filter((u) => u.won).length,
    quests,
    journal,
    topTrigger: Object.entries(triggers).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null,
  }
}

export const INTENSITY_LABEL = ['Clean', 'Tease', 'Lingerie', 'Softcore', 'Hardcore']
