import { LEVELS, contentById, masteryInfo } from '../data/levels'
import { faithById } from '../data/faith'
import { trainingSummary, mountain } from './training'
import { BADGES, RARITY } from '../data/badges'
import { summary, INTENSITY_LABEL } from './stats'
import { shiftDays } from './dates'
import { watchStats, fullDayStreak } from './watches'

// Generates a styled PDF progress report. jsPDF is loaded on demand.
export async function exportPdf(state, today, { includeJournal = true, includeLocked = false } = {}) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  const M = 44
  let y = 0

  const bg = () => {
    doc.setFillColor(7, 10, 26)
    doc.rect(0, 0, W, H, 'F')
  }
  const ensure = (need) => {
    if (y + need > H - M) {
      doc.addPage()
      bg()
      y = M
    }
  }
  const heading = (text, color = [34, 211, 238]) => {
    ensure(40)
    y += 10
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(13)
    doc.setTextColor(...color)
    doc.text(text.toUpperCase(), M, y)
    doc.setDrawColor(...color)
    doc.setLineWidth(1)
    doc.line(M, y + 6, W - M, y + 6)
    y += 24
  }
  const line = (label, value) => {
    ensure(18)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10.5)
    doc.setTextColor(160, 170, 200)
    doc.text(label, M, y)
    doc.setTextColor(240, 244, 255)
    doc.setFont('helvetica', 'bold')
    doc.text(String(value), W - M, y, { align: 'right' })
    y += 17
  }
  const para = (text, color = [220, 226, 245], size = 10.5) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(size)
    doc.setTextColor(...color)
    const lines = doc.splitTextToSize(text, W - M * 2)
    for (const l of lines) {
      ensure(15)
      doc.text(l, M, y)
      y += 14
    }
  }

  // ---- cover header ----
  bg()
  doc.setFillColor(20, 26, 64)
  doc.rect(0, 0, W, 120, 'F')
  doc.setFillColor(34, 211, 238)
  doc.rect(0, 118, W * 0.4, 3, 'F')
  doc.setFillColor(168, 85, 247)
  doc.rect(W * 0.4, 118, W * 0.35, 3, 'F')
  doc.setFillColor(251, 191, 36)
  doc.rect(W * 0.75, 118, W * 0.25, 3, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(26)
  doc.setTextColor(255, 255, 255)
  doc.text('CONTROL QUEST', M, 58)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(170, 180, 220)
  doc.text(`Progress report for ${state.name || 'Hero'} · generated ${today}`, M, 82)
  doc.text('Private — keep this document safe.', M, 98)
  y = 150

  const lvl = LEVELS[state.level]
  heading('Current status')
  line('Stage', `${lvl.tag} · ${lvl.name}`)
  line('Content rule', lvl.content)
  line('Journey started', state.startedAt ?? '-')
  line('Current streak (no masturbation)', `${state.streak} days`)
  line('Best streak', `${state.bestStreak} days`)
  line('Total clean days', state.history.filter((h) => !h.masturbated).length)
  line('Total XP', state.xp)
  line('Weekly bosses defeated', state.bossesDefeated)
  const ms = watchStats(state.watchLog?.morning)
  const es = watchStats(state.watchLog?.evening)
  line('Morning Watch (best streak / held rate)', `${state.watchBest?.morning ?? 0} days / ${ms.rate ?? '-'}%`)
  line('Evening Watch (best streak / held rate)', `${state.watchBest?.evening ?? 0} days / ${es.rate ?? '-'}%`)
  line('Full-Day streak', `${fullDayStreak(state, today)} days`)
  const mi = masteryInfo(state.cleanDays)
  if (state.level === LEVELS.length - 1) line('Mastery level', mi.current ? `${mi.current.tag} · ${mi.current.name}` : 'Not yet (7 clean days for Level 7)')
  line('Focus Forge time', `${Math.round((state.focusLog ?? []).reduce((a, f) => a + f.minutes, 0) / 6) / 10} hours`)
  if (state.faith) line('Faith / worldview', faithById(state.faith).label)
  const tr = trainingSummary(state, today)
  const mt = mountain(state, today)
  line('Pelvic floor streak (current / best)', `${tr.kegelStreak} / ${tr.kegelBest} days · ${tr.totalSets} sets`)
  line('Exercise streak (current / best)', `${tr.exerciseStreak} / ${tr.exerciseBest} days · ${tr.totalMinutes} min`)
  line('Consistency Mountain', `${mt.alt.toLocaleString()} m (${mt.camp.name}) · best ${mt.best.toLocaleString()} m`)
  if (state.hardLock) line('Hard Lock', `Active since ${state.hardLockSince}`)

  const fmt = (s) => [
    ['Check-ins', s.checkins],
    ['Masturbation-free days', s.clean],
    ['Slips', s.slips],
    ['Porn-free days', s.pornFree],
    ['Avg content level', s.avgIntensity === null ? '-' : INTENSITY_LABEL[Math.round(s.avgIntensity)]],
    ['Urges felt / controlled', `${s.urgesFelt} / ${s.urgesWon}`],
    ['Quests completed', s.quests],
    ['Journal entries', s.journal],
    ['Top trigger', s.topTrigger ?? '-'],
  ]
  heading('Last 7 days', [168, 85, 247])
  fmt(summary(state, shiftDays(today, -6), today)).forEach(([a, b]) => line(a, b))
  heading('Last 30 days', [168, 85, 247])
  fmt(summary(state, shiftDays(today, -29), today)).forEach(([a, b]) => line(a, b))

  heading('Badges earned', [251, 191, 36])
  const earned = BADGES.filter((b) => state.badges[b.id])
  if (!earned.length) para('No badges yet — the first ones are close.')
  for (const b of earned) line(`${b.name} (${RARITY[b.rarity].label})`, state.badges[b.id])

  heading('Check-in history (last 60)', [74, 222, 128])
  const hist = state.history.slice(-60).reverse()
  if (!hist.length) para('No check-ins yet.')
  for (const h of hist) {
    const label = h.masturbated ? 'Slip' : h.outcome === 'success' ? 'Success' : 'Hold'
    line(`${h.date} · ${label}`, contentById(h.content).label)
  }

  if (includeJournal) {
    heading('Reflection journal', [244, 114, 182])
    const entries = Object.entries(state.journal)
      .filter(([, j]) => j.today || j.trigger || j.proud)
      .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    if (!entries.length) para('No journal entries yet.')
    for (const [date, j] of entries) {
      ensure(40)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(11)
      doc.setTextColor(244, 114, 182)
      doc.text(date, M, y)
      y += 16
      if (j.locked && !includeLocked) {
        para('[Locked entry — not included]', [120, 130, 160])
      } else {
        if (j.today) para(`How was today: ${j.today}`)
        if (j.trigger) para(`What triggered me: ${j.trigger}`)
        if (j.proud) para(`Proud of: ${j.proud}`)
      }
      y += 6
    }
  }

  // footer page numbers
  const pages = doc.getNumberOfPages()
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(100, 110, 140)
    doc.text(`Control Quest · page ${i} of ${pages}`, W / 2, H - 20, { align: 'center' })
  }

  doc.save(`control-quest-report-${today}.pdf`)
}
