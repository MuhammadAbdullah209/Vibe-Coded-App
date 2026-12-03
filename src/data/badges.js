import { shiftDays } from '../game/dates'
import { bestFullDayRun } from '../game/watches'

// Level badges only count stages reached by progressing in the game (not the starting level).
const reached = (s, n) => s.maxLevel >= n && s.maxLevel > s.startLevel
const lvlProg = (s, n) => {
  const need = Math.max(n - s.startLevel, 1)
  return [Math.min(Math.max(s.maxLevel - s.startLevel, 0), need), need]
}
const urgesWon = (s) => (s.urgeLog ?? []).filter((u) => u.won).length
const focusMinutes = (s) => (s.focusLog ?? []).reduce((a, f) => a + f.minutes, 0)
const journalCount = (s) => Object.values(s.journal ?? {}).filter((j) => j.today || j.trigger || j.proud).length

// No slips in the last 30 days, with at least 25 check-ins in that window
function flawlessMonth(s) {
  const last = s.history[s.history.length - 1]?.date
  if (!last) return [0, 30]
  const from = shiftDays(last, -29)
  const win = s.history.filter((h) => h.date >= from)
  if (win.some((h) => h.masturbated)) {
    const lastSlip = [...win].reverse().find((h) => h.masturbated)
    return [win.filter((h) => h.date > lastSlip.date).length, 30]
  }
  return [Math.min(win.length + (win.length >= 25 ? 30 - win.length : 0), 30), 30]
}

const streak = (n) => ({ check: (s) => s.bestStreak >= n, progress: (s) => [Math.min(s.bestStreak, n), n] })

export const RARITY = {
  common: { label: 'Common', color: '#94a3b8', rank: 0 },
  rare: { label: 'Rare', color: '#38bdf8', rank: 1 },
  epic: { label: 'Epic', color: '#c084fc', rank: 2 },
  legendary: { label: 'Legendary', color: '#fbbf24', rank: 3 },
  mythic: { label: 'Mythic', color: '#f472b6', rank: 4 },
}

export const CATEGORIES = {
  journey: 'Journey',
  streak: 'Streaks',
  watch: 'Day Watches',
  core: 'Pelvic Floor',
  body: 'Exercise & Mountain',
  skill: 'Skills',
  boss: 'Boss Hunts',
  rare: 'Rare Feats',
}

export const BADGES = [
  // ---------- Journey ----------
  {
    id: 'first-step', name: 'The Awakening', category: 'journey', rarity: 'common',
    description: 'Started your Control Quest.',
    design: { shape: 'hex', colors: ['#bae6fd', '#0ea5e9', '#0c4a6e'], accent: '#38bdf8', emblem: 'eye' },
    check: (s) => s.started, progress: (s) => [s.started ? 1 : 0, 1],
  },
  {
    id: 'honest', name: 'Honest Warrior', category: 'journey', rarity: 'common',
    description: 'Completed your first nightly check-in.',
    design: { shape: 'hex', colors: ['#ddd6fe', '#8b5cf6', '#3b0764'], accent: '#a78bfa', emblem: 'check' },
    check: (s) => s.history.length >= 1, progress: (s) => [Math.min(s.history.length, 1), 1],
  },
  {
    id: 'breaker', name: 'Chain Breaker', category: 'journey', rarity: 'rare',
    description: 'Progressed into Level 2 — Resistance.',
    design: { shape: 'wingshield', colors: ['#fdba74', '#ea580c', '#7c2d12'], accent: '#fb923c', emblem: 'fist' },
    check: (s) => reached(s, 1), progress: (s) => lvlProg(s, 1),
  },
  {
    id: 'gold', name: 'Golden Shift', category: 'journey', rarity: 'rare',
    description: 'Reached Softcore level — hardcore is behind you.',
    design: { shape: 'star', colors: ['#fef3c7', '#f59e0b', '#78350f'], accent: '#fcd34d', emblem: 'star' },
    check: (s) => reached(s, 2), progress: (s) => lvlProg(s, 2),
  },
  {
    id: 'controlled', name: 'Ruler of Self', category: 'journey', rarity: 'epic',
    description: 'Reached Level 4 — Controlled.',
    design: { shape: 'medal', colors: ['#fef9c3', '#ca8a04', '#422006'], accent: '#fde047', emblem: 'crown' },
    check: (s) => reached(s, 3), progress: (s) => lvlProg(s, 3),
  },
  {
    id: 'platinum', name: 'Platinum Ascent', category: 'journey', rarity: 'epic',
    description: 'Reached Tease level — nearly free.',
    design: { shape: 'wings', colors: ['#f0fdfa', '#99f6e4', '#115e59'], accent: '#5eead4', emblem: 'wing' },
    check: (s) => reached(s, 4), progress: (s) => lvlProg(s, 4),
  },
  {
    id: 'diamond', name: 'Diamond Mind', category: 'journey', rarity: 'legendary',
    description: 'Reached Clean Mode — no porn, full control.',
    design: { shape: 'gem', colors: ['#ecfeff', '#22d3ee', '#164e63'], accent: '#67e8f9', emblem: 'diamond' },
    check: (s) => reached(s, 5), progress: (s) => lvlProg(s, 5),
  },
  {
    id: 'sealed', name: 'Sealed Vault', category: 'journey', rarity: 'legendary',
    description: 'Activated Hard Lock in Clean Mode.',
    design: { shape: 'shield', colors: ['#e0f2fe', '#0284c7', '#082f49'], accent: '#7dd3fc', emblem: 'lock' },
    check: (s) => !!s.hardLockSince, progress: (s) => [s.hardLockSince ? 1 : 0, 1],
  },
  {
    id: 'guardian', name: 'Clean Guardian', category: 'journey', rarity: 'mythic',
    description: '30 clean days in Clean Mode.',
    design: { shape: 'wings', colors: ['#ecfeff', '#38bdf8', '#082f49'], accent: '#7dd3fc', emblem: 'diamond' },
    check: (s) => s.cleanDays >= 30, progress: (s) => [Math.min(s.cleanDays, 30), 30],
  },

  // ---------- Streaks ----------
  {
    id: 'bronze', name: 'Bronze Will', category: 'streak', rarity: 'common',
    description: '3 days in a row without masturbation.',
    design: { shape: 'shield', colors: ['#fed7aa', '#c2410c', '#431407'], accent: '#fb923c', emblem: 'shield' },
    ...streak(3),
  },
  {
    id: 'silver', name: 'Silver Resolve', category: 'streak', rarity: 'rare',
    description: '7 days in a row without masturbation.',
    design: { shape: 'medal', colors: ['#f8fafc', '#94a3b8', '#1e293b'], accent: '#e2e8f0', emblem: 'seven' },
    ...streak(7),
  },
  {
    id: 'iron', name: 'Iron Will', category: 'streak', rarity: 'epic',
    description: '14-day no-masturbation streak.',
    design: { shape: 'flame', colors: ['#fecaca', '#f43f5e', '#4c0519'], accent: '#fb7185', emblem: 'flame' },
    ...streak(14),
  },
  {
    id: 'unbreakable', name: 'Unbreakable', category: 'streak', rarity: 'epic',
    description: '30-day no-masturbation streak.',
    design: { shape: 'flame', colors: ['#e0e7ff', '#6366f1', '#1e1b4b'], accent: '#818cf8', emblem: 'bolt' },
    ...streak(30),
  },
  {
    id: 'legend', name: 'Living Legend', category: 'streak', rarity: 'legendary',
    description: '60-day no-masturbation streak.',
    design: { shape: 'star', colors: ['#fae8ff', '#d946ef', '#4a044e'], accent: '#f0abfc', emblem: 'crown' },
    ...streak(60),
  },
  {
    id: 'ascended', name: 'Ascended', category: 'streak', rarity: 'mythic',
    description: '90-day no-masturbation streak.',
    design: { shape: 'gem', colors: ['#fff7ed', '#fbbf24', '#7c2d12'], accent: '#fde68a', emblem: 'sun' },
    ...streak(90),
  },
  {
    id: 'eternal', name: 'Eternal Flame', category: 'streak', rarity: 'mythic',
    description: '180-day no-masturbation streak.',
    design: { shape: 'flame', colors: ['#fef9c3', '#f59e0b', '#451a03'], accent: '#fde047', emblem: 'sun' },
    ...streak(180),
  },

  // ---------- Day Watches ----------
  {
    id: 'dawn-guardian', name: 'Dawn Guardian', category: 'watch', rarity: 'rare',
    description: '7-day Morning Watch streak.',
    design: { shape: 'medal', colors: ['#fef3c7', '#f59e0b', '#7c2d12'], accent: '#fcd34d', emblem: 'sun' },
    check: (s) => (s.watchBest?.morning ?? 0) >= 7, progress: (s) => [Math.min(s.watchBest?.morning ?? 0, 7), 7],
  },
  {
    id: 'night-sentinel', name: 'Night Sentinel', category: 'watch', rarity: 'rare',
    description: '7-day Evening Watch streak.',
    design: { shape: 'shield', colors: ['#e0e7ff', '#6366f1', '#1e1b4b'], accent: '#a5b4fc', emblem: 'moon' },
    check: (s) => (s.watchBest?.evening ?? 0) >= 7, progress: (s) => [Math.min(s.watchBest?.evening ?? 0, 7), 7],
  },
  {
    id: 'sun-and-moon', name: 'Sun & Moon', category: 'watch', rarity: 'epic',
    description: '30-day streak on both Morning and Evening Watch.',
    design: { shape: 'star', colors: ['#fdf4ff', '#a855f7', '#3b0764'], accent: '#fcd34d', emblem: 'moon' },
    check: (s) => Math.min(s.watchBest?.morning ?? 0, s.watchBest?.evening ?? 0) >= 30,
    progress: (s) => [Math.min(s.watchBest?.morning ?? 0, s.watchBest?.evening ?? 0, 30), 30],
  },
  {
    id: 'around-clock', name: 'Around the Clock', category: 'watch', rarity: 'legendary',
    description: '14 Full-Days in a row: morning held, evening held, clean night.',
    design: { shape: 'gem', colors: ['#fefce8', '#eab308', '#1e1b4b'], accent: '#c4b5fd', emblem: 'sun' },
    check: (s) => bestFullDayRun(s) >= 14, progress: (s) => [Math.min(bestFullDayRun(s), 14), 14],
  },

  // ---------- Pelvic floor streak series ----------
  ...[
    [3, 'Core Spark', 'common', 'hex', ['#dcfce7', '#22c55e', '#052e16'], '#86efac', 'orb'],
    [7, 'Iron Core', 'rare', 'shield', ['#e0f2fe', '#0ea5e9', '#082f49'], '#7dd3fc', 'fist'],
    [14, 'Steel Core', 'epic', 'wingshield', ['#f1f5f9', '#64748b', '#0f172a'], '#e2e8f0', 'fist'],
    [30, 'Titan Core', 'legendary', 'star', ['#fef9c3', '#eab308', '#422006'], '#fde047', 'bolt'],
    [60, 'Core Master', 'legendary', 'gem', ['#faf5ff', '#a855f7', '#2e1065'], '#e9d5ff', 'crown'],
    [100, 'Unbreakable Core', 'mythic', 'wings', ['#fdf2f8', '#ec4899', '#500724'], '#fbcfe8', 'diamond'],
  ].map(([n, name, rarity, shape, colors, accent, emblem]) => ({
    id: `core-${n}`, name, category: 'core', rarity,
    description: `${n}-day Pelvic Floor streak (${3} guided sets every day).`,
    design: { shape, colors, accent, emblem },
    check: (s) => (s.trainBest?.kegel ?? 0) >= n, progress: (s) => [Math.min(s.trainBest?.kegel ?? 0, n), n],
  })),
  {
    id: 'core-first', name: 'First Squeeze', category: 'core', rarity: 'common',
    description: 'Completed your first guided pelvic floor set.',
    design: { shape: 'medal', colors: ['#ecfdf5', '#10b981', '#022c22'], accent: '#6ee7b7', emblem: 'check' },
    check: (s) => Object.keys(s.kegelLog ?? {}).length >= 1, progress: (s) => [Math.min(Object.keys(s.kegelLog ?? {}).length, 1), 1],
  },

  // ---------- Pelvic moves: squats, toe taps, butterfly ----------
  ...[
    ['squat', 'Squat', ['#ffedd5', '#f97316', '#431407'], '#fdba74', 'fist'],
    ['toetap', 'Toe Tap', ['#cffafe', '#06b6d4', '#083344'], '#67e8f9', 'bolt'],
    ['butterfly', 'Butterfly', ['#f3e8ff', '#a855f7', '#3b0764'], '#d8b4fe', 'wing'],
  ].flatMap(([id, label, colors, accent, emblem]) =>
    [
      [3, `${label} Starter`, 'common', 'hex'],
      [7, `${label} Week`, 'rare', 'shield'],
      [30, `${label} Master`, 'legendary', 'star'],
    ].map(([n, name, rarity, shape]) => ({
      id: `${id}-${n}`, name, category: 'core', rarity,
      description: `${n}-day ${label === 'Butterfly' ? 'Butterfly Stretch' : label === 'Squat' ? 'Pelvic Squat' : 'Toe Tap'} streak (one guided routine a day).`,
      design: { shape, colors, accent, emblem },
      check: (s) => (s.trainBest?.moves?.[id] ?? 0) >= n, progress: (s) => [Math.min(s.trainBest?.moves?.[id] ?? 0, n), n],
    })),
  ),
  {
    id: 'full-circuit', name: 'Full Circuit', category: 'core', rarity: 'epic',
    description: 'In one day: 3 Kegel sets + Pelvic Squats + Toe Taps + Butterfly Stretch.',
    design: { shape: 'gem', colors: ['#ecfeff', '#22d3ee', '#1e1b4b'], accent: '#c084fc', emblem: 'star' },
    check: (s) => Object.entries(s.movesLog ?? {}).some(([d, m]) => m.squat && m.toetap && m.butterfly && (s.kegelLog?.[d] ?? 0) >= 3),
    progress: (s) => [Object.entries(s.movesLog ?? {}).some(([d, m]) => m.squat && m.toetap && m.butterfly && (s.kegelLog?.[d] ?? 0) >= 3) ? 1 : 0, 1],
  },

  // ---------- Exercise streak series ----------
  ...[
    [3, 'First Sweat', 'common', 'hex', ['#ffedd5', '#f97316', '#431407'], '#fdba74', 'flame'],
    [7, 'Week Warrior', 'rare', 'shield', ['#fee2e2', '#ef4444', '#450a0a'], '#fca5a5', 'sword'],
    [30, 'Iron Habit', 'epic', 'wingshield', ['#e2e8f0', '#475569', '#020617'], '#cbd5e1', 'fist'],
    [100, 'Relentless', 'mythic', 'star', ['#fff7ed', '#ea580c', '#431407'], '#fed7aa', 'crown'],
  ].map(([n, name, rarity, shape, colors, accent, emblem]) => ({
    id: `move-${n}`, name, category: 'body', rarity,
    description: `${n}-day exercise streak (15+ minutes a day).`,
    design: { shape, colors, accent, emblem },
    check: (s) => (s.trainBest?.exercise ?? 0) >= n, progress: (s) => [Math.min(s.trainBest?.exercise ?? 0, n), n],
  })),

  // ---------- Consistency Mountain ----------
  ...[
    [1, 'Camp I', 'rare', '#38bdf8', 1000],
    [3, 'Camp III', 'epic', '#a78bfa', 4500],
    [4, 'Death Zone', 'legendary', '#e0f2fe', 7000],
    [5, 'Summit', 'mythic', '#fbbf24', 8848],
  ].map(([idx, name, rarity, color, alt]) => ({
    id: `mtn-${idx}`, name: `${name} Reached`, category: 'body', rarity,
    description: `Climbed the Consistency Mountain to ${alt.toLocaleString()} m.`,
    design: { shape: idx >= 5 ? 'gem' : 'medal', colors: ['#f8fafc', color, '#0f172a'], accent: color, emblem: idx >= 5 ? 'crown' : 'star' },
    check: (s) => (s.trainBest?.camp ?? 0) >= idx, progress: (s) => [Math.min(s.trainBest?.alt ?? 0, alt), alt],
  })),

  // ---------- Skills ----------
  {
    id: 'first-stand', name: 'First Stand', category: 'skill', rarity: 'common',
    description: 'Won your first SOS battle against an urge.',
    design: { shape: 'hex', colors: ['#fce7f3', '#db2777', '#500724'], accent: '#f9a8d4', emblem: 'shield' },
    check: (s) => urgesWon(s) >= 1, progress: (s) => [Math.min(urgesWon(s), 1), 1],
  },
  {
    id: 'urge-slayer', name: 'Urge Slayer', category: 'skill', rarity: 'epic',
    description: 'Defeated 10 urges in SOS mode.',
    design: { shape: 'hex', colors: ['#fce7f3', '#ec4899', '#500724'], accent: '#f9a8d4', emblem: 'bolt' },
    check: (s) => urgesWon(s) >= 10, progress: (s) => [Math.min(urgesWon(s), 10), 10],
  },
  {
    id: 'urge-overlord', name: 'Urge Overlord', category: 'skill', rarity: 'legendary',
    description: 'Defeated 50 urges in SOS mode.',
    design: { shape: 'star', colors: ['#ffe4e6', '#e11d48', '#4c0519'], accent: '#fda4af', emblem: 'bolt' },
    check: (s) => urgesWon(s) >= 50, progress: (s) => [Math.min(urgesWon(s), 50), 50],
  },
  {
    id: 'quest-master', name: 'Quest Master', category: 'skill', rarity: 'rare',
    description: 'Completed 30 daily quests.',
    design: { shape: 'shield', colors: ['#dcfce7', '#22c55e', '#052e16'], accent: '#86efac', emblem: 'scroll' },
    check: (s) => s.questsCompleted >= 30, progress: (s) => [Math.min(s.questsCompleted, 30), 30],
  },
  {
    id: 'scribe', name: 'Inner Scribe', category: 'skill', rarity: 'rare',
    description: 'Wrote 7 reflection journal entries.',
    design: { shape: 'medal', colors: ['#fef3c7', '#d97706', '#451a03'], accent: '#fcd34d', emblem: 'quill' },
    check: (s) => journalCount(s) >= 7, progress: (s) => [Math.min(journalCount(s), 7), 7],
  },
  {
    id: 'chronicler', name: 'The Chronicler', category: 'skill', rarity: 'epic',
    description: 'Wrote 30 reflection journal entries.',
    design: { shape: 'wingshield', colors: ['#fef3c7', '#b45309', '#451a03'], accent: '#fbbf24', emblem: 'quill' },
    check: (s) => journalCount(s) >= 30, progress: (s) => [Math.min(journalCount(s), 30), 30],
  },

  {
    id: 'forge-first', name: 'First Forge', category: 'skill', rarity: 'common',
    description: 'Completed your first Focus Forge session.',
    design: { shape: 'hex', colors: ['#ffedd5', '#f97316', '#431407'], accent: '#fdba74', emblem: 'flame' },
    check: (s) => (s.focusLog ?? []).length >= 1, progress: (s) => [Math.min((s.focusLog ?? []).length, 1), 1],
  },
  {
    id: 'deep-worker', name: 'Deep Worker', category: 'skill', rarity: 'epic',
    description: 'Forged 10 hours of focused work.',
    design: { shape: 'wingshield', colors: ['#fef3c7', '#f59e0b', '#451a03'], accent: '#fcd34d', emblem: 'bolt' },
    check: (s) => focusMinutes(s) >= 600, progress: (s) => [Math.min(focusMinutes(s), 600), 600],
  },
  {
    id: 'scholar', name: 'Mind Scholar', category: 'skill', rarity: 'rare',
    description: 'Read all 9 “How It Works” brain lessons.',
    design: { shape: 'medal', colors: ['#cffafe', '#06b6d4', '#083344'], accent: '#67e8f9', emblem: 'eye' },
    check: (s) => (s.learnRead ?? []).length >= 9, progress: (s) => [Math.min((s.learnRead ?? []).length, 9), 9],
  },
  {
    id: 'wave-rider', name: 'Wave Rider', category: 'skill', rarity: 'rare',
    description: 'Cut an urge’s strength by 5+ points in a single SOS session.',
    design: { shape: 'shield', colors: ['#e0f2fe', '#0ea5e9', '#082f49'], accent: '#7dd3fc', emblem: 'orb' },
    check: (s) => (s.urgeLog ?? []).some((u) => u.before && u.after && u.before - u.after >= 5),
    progress: (s) => [(s.urgeLog ?? []).some((u) => u.before && u.after && u.before - u.after >= 5) ? 1 : 0, 1],
  },
  {
    id: 'diamond-mind', name: 'Diamond Mind', category: 'rare', rarity: 'mythic',
    description: 'Reached Mastery Level 10 — 90 clean days in Clean Mode.',
    design: { shape: 'gem', colors: ['#ecfeff', '#06b6d4', '#083344'], accent: '#a5f3fc', emblem: 'crown' },
    check: (s) => (s.masteryBest ?? -1) >= 3, progress: (s) => [Math.min(s.cleanDays ?? 0, 90), 90],
  },

  // ---------- Bosses ----------
  {
    id: 'boss-1', name: 'Boss Slayer', category: 'boss', rarity: 'rare',
    description: 'Defeated your first Weekly Boss Challenge.',
    design: { shape: 'shield', colors: ['#ede9fe', '#7c3aed', '#2e1065'], accent: '#c4b5fd', emblem: 'sword' },
    check: (s) => s.bossesDefeated >= 1, progress: (s) => [Math.min(s.bossesDefeated, 1), 1],
  },
  {
    id: 'boss-5', name: 'Warlord', category: 'boss', rarity: 'epic',
    description: 'Defeated 5 Weekly Bosses.',
    design: { shape: 'wingshield', colors: ['#ede9fe', '#8b5cf6', '#2e1065'], accent: '#c4b5fd', emblem: 'sword' },
    check: (s) => s.bossesDefeated >= 5, progress: (s) => [Math.min(s.bossesDefeated, 5), 5],
  },
  {
    id: 'boss-15', name: 'Conqueror', category: 'boss', rarity: 'legendary',
    description: 'Defeated 15 Weekly Bosses.',
    design: { shape: 'star', colors: ['#f5f3ff', '#7c3aed', '#1e1b4b'], accent: '#a78bfa', emblem: 'crown' },
    check: (s) => s.bossesDefeated >= 15, progress: (s) => [Math.min(s.bossesDefeated, 15), 15],
  },

  // ---------- Rare feats ----------
  {
    id: 'phoenix', name: 'Phoenix Rising', category: 'rare', rarity: 'epic',
    description: 'Came back from a relapse to a 7-day streak.',
    design: { shape: 'wings', colors: ['#ffedd5', '#f97316', '#431407'], accent: '#fdba74', emblem: 'flame' },
    check: (s) => s.slips >= 1 && s.streak >= 7, progress: (s) => [s.slips >= 1 ? Math.min(s.streak, 7) : 0, 7],
  },
  {
    id: 'flawless', name: 'Flawless Month', category: 'rare', rarity: 'legendary',
    description: 'Never relapsed in a month — 30 days, 25+ check-ins, zero slips.',
    design: { shape: 'gem', colors: ['#f5f3ff', '#a855f7', '#2e1065'], accent: '#d8b4fe', emblem: 'moon' },
    check: (s) => {
      const last = s.history[s.history.length - 1]?.date
      if (!last || !s.startedAt || s.startedAt > shiftDays(last, -29)) return false
      const win = s.history.filter((h) => h.date >= shiftDays(last, -29))
      return win.length >= 25 && !win.some((h) => h.masturbated)
    },
    progress: flawlessMonth,
  },
]

export const badgeById = (id) => BADGES.find((b) => b.id === id)
