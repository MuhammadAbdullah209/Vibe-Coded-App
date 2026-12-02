// Content intensity scale used in nightly check-ins.
// Higher number = more intense content.
export const CONTENT = [
  { id: 'hardcore', label: 'Hardcore', short: 'Hardcore nude', intensity: 4, color: '#ef4444', hint: 'Full explicit content' },
  { id: 'softcore', label: 'Softcore', short: 'Softcore / explicit', intensity: 3, color: '#f97316', hint: 'Nudity, less intense' },
  { id: 'lingerie', label: 'Lingerie & Bikini', short: 'Lingerie / bikini', intensity: 2, color: '#eab308', hint: 'Covered body, sensual' },
  { id: 'tease', label: 'Tease / Soft', short: 'Mild tease', intensity: 1, color: '#4ade80', hint: 'Skirts, dresses, mild' },
  { id: 'none', label: 'Nothing — Clean', short: 'Clean', intensity: 0, color: '#22d3ee', hint: 'No porn at all today' },
]

export const contentById = (id) => CONTENT.find((c) => c.id === id) ?? CONTENT[0]

// The six stages of the journey.
// maxIntensity: highest content intensity that still counts as a "clean day" for this level.
// daysToAdvance: successful days needed to unlock the next stage.
export const LEVELS = [
  {
    index: 0,
    key: 'dark-zone',
    tag: 'LEVEL 1',
    name: 'Dark Zone',
    content: 'Hardcore Nude Porn + Masturbation',
    short: 'Hardcore + Masturbation',
    description: 'The starting point. Every hero begins in the dark — what matters is that you chose to start.',
    goal: 'Go a full day without masturbating.',
    maxIntensity: 4,
    daysToAdvance: 2,
    intensity: 100,
    control: 10,
    color: '#ef4444',
    accent: '#fca5a5',
    design: { shape: 'chain', colors: ['#6b7280', '#374151', '#111827'], accent: '#ef4444', emblem: 'lock' },
  },
  {
    index: 1,
    key: 'resistance',
    tag: 'LEVEL 2',
    name: 'Resistance',
    content: 'Hardcore Nude Porn + No Masturbation',
    short: 'Hardcore, no masturbation',
    description: 'The painful stage. Urges are loud here — every day you hold the line, your brain rewires.',
    goal: 'Stay masturbation-free while you begin to lower intensity.',
    maxIntensity: 4,
    daysToAdvance: 5,
    intensity: 90,
    control: 20,
    color: '#f97316',
    accent: '#fdba74',
    design: { shape: 'wingshield', colors: ['#fdba74', '#c2410c', '#7c2d12'], accent: '#fb923c', emblem: 'shield' },
  },
  {
    index: 2,
    key: 'soft-transition',
    tag: 'LEVEL 3',
    name: 'Soft Transition',
    content: 'Softcore / Explicit + No Masturbation',
    short: 'Softcore, no masturbation',
    description: 'Hardcore is behind you. Intensity is dropping and your control is getting real.',
    goal: 'No hardcore. Softcore at most. Zero masturbation.',
    maxIntensity: 3,
    daysToAdvance: 7,
    intensity: 65,
    control: 40,
    color: '#f59e0b',
    accent: '#fcd34d',
    design: { shape: 'medal', colors: ['#f1f5f9', '#94a3b8', '#334155'], accent: '#fb923c', emblem: 'orb' },
  },
  {
    index: 3,
    key: 'controlled',
    tag: 'LEVEL 4',
    name: 'Controlled',
    content: 'Lingerie & Bikini + Strong Self Control',
    short: 'Lingerie / bikini only',
    description: 'No nudity. You decide what you consume — it no longer decides for you.',
    goal: 'Nothing beyond lingerie/bikini. Zero masturbation.',
    maxIntensity: 2,
    daysToAdvance: 10,
    intensity: 40,
    control: 60,
    color: '#eab308',
    accent: '#fde047',
    design: { shape: 'star', colors: ['#fef08a', '#eab308', '#854d0e'], accent: '#fde047', emblem: 'star' },
  },
  {
    index: 4,
    key: 'tease-master',
    tag: 'LEVEL 5',
    name: 'Tease Master',
    content: 'Mild Tease / Soft Content Only',
    short: 'Mild tease only',
    description: 'You are almost free. Content barely holds power over you anymore.',
    goal: 'Only mild content, if any. Zero masturbation.',
    maxIntensity: 1,
    daysToAdvance: 14,
    intensity: 20,
    control: 80,
    color: '#4ade80',
    accent: '#86efac',
    design: { shape: 'wings', colors: ['#ecfdf5', '#6ee7b7', '#065f46'], accent: '#4ade80', emblem: 'wing' },
  },
  {
    index: 5,
    key: 'clean-mode',
    tag: 'FINAL',
    name: 'Clean Mode',
    content: 'No Porn + Full Self Control',
    short: 'No porn, full control',
    description: 'You made it. Now the quest is to protect this freedom — one clean day at a time.',
    goal: 'Maintain: no porn, no masturbation.',
    maxIntensity: 0,
    daysToAdvance: Infinity,
    intensity: 0,
    control: 100,
    color: '#22d3ee',
    accent: '#a5f3fc',
    design: { shape: 'gem', colors: ['#ecfeff', '#22d3ee', '#0e7490'], accent: '#67e8f9', emblem: 'diamond' },
  },
]

export const MAX_LEVEL = LEVELS.length - 1

// ---- Mastery levels: the climb continues after Clean Mode ----
// Unlocked by consecutive clean days in Clean Mode (state.cleanDays). A breach resets cleanDays,
// so mastery has to be protected, not just reached once.
export const MASTERY = [
  { index: 6, tag: 'LEVEL 7', name: 'Iron Will', days: 7, color: '#94a3b8', perk: 'One full clean week. The cravings are getting quieter.', design: { shape: 'shield', colors: ['#f1f5f9', '#64748b', '#0f172a'], accent: '#cbd5e1', emblem: 'shield' } },
  { index: 7, tag: 'LEVEL 8', name: 'Steel Guardian', days: 21, color: '#38bdf8', perk: 'Three weeks. New habits are now forming real pathways.', design: { shape: 'wingshield', colors: ['#e0f2fe', '#0284c7', '#082f49'], accent: '#7dd3fc', emblem: 'sword' } },
  { index: 8, tag: 'LEVEL 9', name: 'Golden Monk', days: 45, color: '#fbbf24', perk: 'Six weeks of stillness. Focus and energy are yours again.', design: { shape: 'medal', colors: ['#fef9c3', '#eab308', '#422006'], accent: '#fde047', emblem: 'sun' } },
  { index: 9, tag: 'LEVEL 10', name: 'Diamond Mind', days: 90, color: '#67e8f9', perk: '90 days — the classic reboot milestone. Your brain has had time to rewire.', design: { shape: 'gem', colors: ['#ecfeff', '#06b6d4', '#083344'], accent: '#a5f3fc', emblem: 'diamond' } },
  { index: 10, tag: 'LEVEL 11', name: 'Sage', days: 180, color: '#c084fc', perk: 'Half a year. You now help others by example.', design: { shape: 'star', colors: ['#faf5ff', '#a855f7', '#2e1065'], accent: '#e9d5ff', emblem: 'eye' } },
  { index: 11, tag: 'LEVEL 12', name: 'Free Soul', days: 365, color: '#f472b6', perk: 'A full year of freedom. This is who you are now.', design: { shape: 'wings', colors: ['#fdf2f8', '#ec4899', '#500724'], accent: '#fbcfe8', emblem: 'crown' } },
]
export const TOTAL_LEVELS = LEVELS.length + MASTERY.length

// Current mastery tier (-1 = none yet) and progress toward the next one
export function masteryInfo(cleanDays = 0) {
  let tier = -1
  MASTERY.forEach((m, i) => {
    if (cleanDays >= m.days) tier = i
  })
  const next = MASTERY[tier + 1] ?? null
  const from = tier >= 0 ? MASTERY[tier].days : 0
  const pct = next ? Math.min(100, ((cleanDays - from) / (next.days - from)) * 100) : 100
  return { tier, current: tier >= 0 ? MASTERY[tier] : null, next, pct, left: next ? next.days - cleanDays : 0 }
}

// ---- XP rank titles ----
const RANK_TITLES = ['Recruit', 'Initiate', 'Fighter', 'Warrior', 'Knight', 'Champion', 'Guardian', 'Vanguard', 'Hero', 'Paladin', 'Warlord', 'Legend', 'Mythic', 'Immortal']
export const rankTitle = (rank) => RANK_TITLES[Math.min(Math.floor((rank - 1) / 2), RANK_TITLES.length - 1)]
