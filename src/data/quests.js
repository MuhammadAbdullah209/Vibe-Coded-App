// Quest pools. `levels` = which level indexes may receive the quest.
const ALL = [0, 1, 2, 3, 4, 5]

export const QUESTS = [
  // ---- Dark Zone / Resistance ----
  { id: 'q-no-m-today', text: 'Go the whole day without masturbating', icon: '🛡️', xp: 40, levels: [0] },
  { id: 'q-delay-30', text: 'When an urge hits, delay 30 minutes before doing anything', icon: '⏳', xp: 25, levels: [0, 1] },
  { id: 'q-one-session', text: 'Limit yourself to one short viewing session today (max 15 min)', icon: '⏱️', xp: 25, levels: [0, 1] },
  { id: 'q-try-softcore', text: 'Today only watch Softcore — no hardcore', icon: '🔽', xp: 40, levels: [1] },
  { id: 'q-no-hardcore-am', text: 'No hardcore content before evening', icon: '🌅', xp: 25, levels: [0, 1] },
  { id: 'q-delete-one', text: 'Delete one saved folder, bookmark or account', icon: '🗑️', xp: 30, levels: [0, 1, 2] },

  // ---- Soft Transition / Controlled ----
  { id: 'q-no-nudity', text: 'Try a nudity-free day — lingerie at most', icon: '🔽', xp: 40, levels: [2] },
  { id: 'q-tease-only', text: 'Practice: only mild tease content today', icon: '🔽', xp: 40, levels: [3] },
  { id: 'q-clean-day', text: 'Try one fully clean day — no content at all', icon: '💎', xp: 50, levels: [4] },
  { id: 'q-blocker', text: 'Set up a content blocker on your phone', icon: '🧱', xp: 35, levels: [1, 2, 3] },
  { id: 'q-no-scroll', text: 'No endless scrolling on social feeds after 10 PM', icon: '📵', xp: 25, levels: [2, 3, 4, 5] },
  { id: 'q-unfollow', text: 'Unfollow 5 accounts that trigger you', icon: '🚫', xp: 30, levels: [2, 3, 4, 5] },

  // ---- Universal ----
  { id: 'q-no-after-9', text: 'No porn after 9 PM', icon: '🌙', xp: 30, levels: [0, 1, 2, 3, 4] },
  { id: 'q-pushups', text: 'When an urge comes, do 10 push-ups instead', icon: '💪', xp: 25, levels: ALL },
  { id: 'q-reasons', text: 'Write 3 reasons why you want control', icon: '✍️', xp: 25, levels: ALL },
  { id: 'q-cold-shower', text: 'Take a cold shower when triggered', icon: '🚿', xp: 30, levels: ALL },
  { id: 'q-walk', text: 'Go for a 20-minute walk outside', icon: '🚶', xp: 20, levels: ALL },
  { id: 'q-phone-out', text: 'Keep your phone out of the bedroom tonight', icon: '📱', xp: 30, levels: ALL },
  { id: 'q-water', text: 'Drink 8 glasses of water', icon: '💧', xp: 15, levels: ALL },
  { id: 'q-workout', text: 'Complete a 15-minute workout', icon: '🏋️', xp: 30, levels: ALL },
  { id: 'q-meditate', text: 'Meditate or breathe slowly for 5 minutes', icon: '🧘', xp: 20, levels: ALL },
  { id: 'q-call', text: 'Talk to a friend or family member', icon: '📞', xp: 20, levels: ALL },
  { id: 'q-gratitude', text: 'Write down 3 things you are grateful for', icon: '🙏', xp: 20, levels: ALL },
  { id: 'q-read', text: 'Read 10 pages of a book', icon: '📖', xp: 20, levels: ALL },
  { id: 'q-sleep', text: 'Be in bed before midnight', icon: '😴', xp: 25, levels: ALL },
  { id: 'q-triggers', text: 'Name your #1 trigger and plan how to dodge it', icon: '🎯', xp: 25, levels: ALL },
  { id: 'q-public', text: 'Use your laptop only in shared spaces today', icon: '🏠', xp: 25, levels: ALL },
  { id: 'q-skill', text: 'Spend 30 minutes on a skill or hobby', icon: '🎨', xp: 25, levels: ALL },
  { id: 'q-future', text: 'Visualize your future self in Clean Mode for 2 minutes', icon: '🔮', xp: 20, levels: ALL },
  { id: 'q-help', text: 'Encourage or help someone today', icon: '🤝', xp: 20, levels: [5] },

  // ---- Productive (move your life forward) ----
  { id: 'q-focus', text: 'Finish one 25-minute Focus Forge session', icon: '⚒️', xp: 30, levels: ALL },
  { id: 'q-plan', text: 'Write tomorrow’s top 3 tasks before bed', icon: '📝', xp: 20, levels: ALL },
  { id: 'q-learn', text: 'Learn something new for 20 minutes (course, video, article)', icon: '🎓', xp: 25, levels: ALL },
  { id: 'q-tidy', text: 'Clean and organize your room', icon: '🧹', xp: 20, levels: ALL },
  { id: 'q-lesson', text: 'Read one lesson in How It Works', icon: '🧠', xp: 15, levels: ALL },
  { id: 'q-spirit', text: 'Spend 10 minutes in prayer, scripture or quiet reflection', icon: '🕊️', xp: 20, levels: ALL },
  { id: 'q-kegel', text: 'Complete 3 guided pelvic floor sets (Train tab)', icon: '🎯', xp: 25, levels: ALL },
  { id: 'q-moves', text: 'Do Pelvic Squats, Toe Taps and the Butterfly Stretch', icon: '🦋', xp: 25, levels: ALL },
  { id: 'q-family', text: 'Help someone at home without being asked', icon: '🏡', xp: 20, levels: ALL },
]

// Deterministic pseudo random from a string seed
function seeded(seedStr) {
  let h = 1779033703 ^ seedStr.length
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    h ^= h >>> 16
    return (h >>> 0) / 4294967296
  }
}

// 4 quests a day: 1 level-specific "main quest" + 3 others, stable for the whole day.
export function getDailyQuests(level, dateKey) {
  const rand = seeded(`${dateKey}-${level}`)
  const pool = QUESTS.filter((q) => q.levels.includes(level))
  const specific = pool.filter((q) => q.levels.length <= 3)
  const general = pool.filter((q) => q.levels.length > 3)

  const shuffle = (arr) => {
    const a = [...arr]
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }

  const main = shuffle(specific)[0]
  const rest = shuffle(general).filter((q) => q.id !== main?.id)
  const picked = main ? [{ ...main, main: true }, ...rest.slice(0, 3)] : rest.slice(0, 4)
  return picked
}

export const ALL_QUESTS_BONUS_XP = 50
