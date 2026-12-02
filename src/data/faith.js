// Faith & worldview. Believers get scripture; atheists / agnostics get motivational quotes.
// Each item: { text, ref, kind } where kind is 'guard' (lust / eyes), 'urge' (in-the-moment strength),
// 'mercy' (after a slip) or 'rise' (growth / discipline).
// Translations: Qur'an — Sahih International; Bible — World English Bible (public domain);
// Gita / Dhammapada / Sikh scripture — common English renderings.

export const FAITHS = [
  { id: 'islam', label: 'Islam', icon: '☪️', color: '#34d399', kind: 'faith', source: 'Qur’an & Hadith', God: 'Allah' },
  { id: 'christianity', label: 'Christianity', icon: '✝️', color: '#60a5fa', kind: 'faith', source: 'The Bible', God: 'God' },
  { id: 'judaism', label: 'Judaism', icon: '✡️', color: '#93c5fd', kind: 'faith', source: 'Tanakh & Talmud', God: 'Hashem' },
  { id: 'hinduism', label: 'Hinduism', icon: '🕉️', color: '#fb923c', kind: 'faith', source: 'Bhagavad Gita', God: 'the Divine' },
  { id: 'buddhism', label: 'Buddhism', icon: '☸️', color: '#fbbf24', kind: 'faith', source: 'Dhammapada', God: null },
  { id: 'sikhism', label: 'Sikhism', icon: '🪯', color: '#f59e0b', kind: 'faith', source: 'Guru Granth Sahib', God: 'Waheguru' },
  { id: 'spiritual', label: 'Spiritual, not religious', icon: '✨', color: '#c084fc', kind: 'spiritual', source: 'Wisdom traditions', God: null },
  { id: 'atheist', label: 'Atheist / Agnostic', icon: '🧠', color: '#22d3ee', kind: 'secular', source: 'Motivation & philosophy', God: null },
  { id: 'none', label: 'Prefer not to say', icon: '🤐', color: '#94a3b8', kind: 'secular', source: 'Motivation & philosophy', God: null },
]

export const faithById = (id) => FAITHS.find((f) => f.id === id) ?? FAITHS.find((f) => f.id === 'none')
export const isSecular = (id) => faithById(id).kind === 'secular'

const SECULAR = [
  { kind: 'guard', text: 'No man is free who is not master of himself.', ref: 'Epictetus' },
  { kind: 'urge', text: 'You have power over your mind — not outside events. Realize this, and you will find strength.', ref: 'Marcus Aurelius (paraphrase)' },
  { kind: 'urge', text: 'We suffer more often in imagination than in reality.', ref: 'Seneca' },
  { kind: 'rise', text: 'The impediment to action advances action. What stands in the way becomes the way.', ref: 'Marcus Aurelius, Meditations 5.20' },
  { kind: 'rise', text: 'Waste no more time arguing about what a good man should be. Be one.', ref: 'Marcus Aurelius, Meditations 10.16' },
  { kind: 'rise', text: 'It is not that we have a short time to live, but that we waste a lot of it.', ref: 'Seneca, On the Shortness of Life' },
  { kind: 'rise', text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', ref: 'Will Durant, on Aristotle' },
  { kind: 'guard', text: 'The first and best victory is to conquer self.', ref: 'Plato' },
  { kind: 'urge', text: 'Difficulties strengthen the mind, as labor does the body.', ref: 'Seneca' },
  { kind: 'mercy', text: 'A slip is a data point, not a verdict. Your brain learns from what you do next.', ref: 'Control Quest' },
  { kind: 'mercy', text: 'Fall seven times, stand up eight.', ref: 'Japanese proverb' },
  { kind: 'urge', text: 'The urge is a wave. It rises, peaks and breaks — usually within 20 minutes. Outlast it.', ref: 'Urge-surfing principle' },
  { kind: 'rise', text: 'Discipline is choosing between what you want now and what you want most.', ref: 'Unknown' },
  { kind: 'guard', text: 'Mastering others is strength. Mastering yourself is true power.', ref: 'Lao Tzu, Tao Te Ching 33' },
]

export const SCRIPTURE = {
  islam: [
    { kind: 'guard', text: 'Tell the believing men to reduce [some] of their vision and guard their private parts. That is purer for them. Indeed, Allah is Acquainted with what they do.', ref: 'Qur’an 24:30' },
    { kind: 'guard', text: 'And do not approach unlawful sexual intercourse. Indeed, it is ever an immorality and is evil as a way.', ref: 'Qur’an 17:32' },
    { kind: 'urge', text: 'Indeed, those who fear Allah — when an impulse touches them from Satan, they remember [Him] and at once they have insight.', ref: 'Qur’an 7:201' },
    { kind: 'urge', text: 'Allah does not charge a soul except [with that within] its capacity.', ref: 'Qur’an 2:286' },
    { kind: 'urge', text: 'For indeed, with hardship [will be] ease. Indeed, with hardship [will be] ease.', ref: 'Qur’an 94:5–6' },
    { kind: 'guard', text: 'But as for he who feared the position of his Lord and prevented the soul from [unlawful] inclination, then indeed, Paradise will be [his] refuge.', ref: 'Qur’an 79:40–41' },
    { kind: 'rise', text: 'Indeed, Allah will not change the condition of a people until they change what is in themselves.', ref: 'Qur’an 13:11' },
    { kind: 'rise', text: 'And those who strive for Us — We will surely guide them to Our ways. And indeed, Allah is with the doers of good.', ref: 'Qur’an 29:69' },
    { kind: 'mercy', text: 'Say, “O My servants who have transgressed against themselves, do not despair of the mercy of Allah. Indeed, Allah forgives all sins. Indeed, it is He who is the Forgiving, the Merciful.”', ref: 'Qur’an 39:53' },
    { kind: 'mercy', text: 'And those who, when they commit an immorality or wrong themselves, remember Allah and seek forgiveness for their sins — and who can forgive sins except Allah?', ref: 'Qur’an 3:135' },
    { kind: 'guard', text: 'Whoever can guarantee me what is between his jaws and what is between his legs, I guarantee him Paradise.', ref: 'Sahih al-Bukhari 6474' },
    { kind: 'rise', text: 'O young people! Whoever among you is able to marry should marry… and whoever is not able should fast, for fasting is a shield for him.', ref: 'Sahih al-Bukhari 5066 (summary)' },
  ],
  christianity: [
    { kind: 'guard', text: 'But I tell you that everyone who gazes at a woman to lust after her has committed adultery with her already in his heart.', ref: 'Matthew 5:28' },
    { kind: 'guard', text: 'I made a covenant with my eyes; how then should I look lustfully at a young woman?', ref: 'Job 31:1' },
    { kind: 'guard', text: 'Turn my eyes away from looking at worthless things. Revive me in your ways.', ref: 'Psalm 119:37' },
    { kind: 'urge', text: 'No temptation has taken you except what is common to man. God is faithful, who will not allow you to be tempted above what you are able, but will with the temptation also make the way of escape, that you may be able to endure it.', ref: '1 Corinthians 10:13' },
    { kind: 'urge', text: 'Flee sexual immorality!', ref: '1 Corinthians 6:18' },
    { kind: 'urge', text: 'Flee from youthful lusts; but pursue righteousness, faith, love, and peace with those who call on the Lord out of a pure heart.', ref: '2 Timothy 2:22' },
    { kind: 'urge', text: 'I can do all things through Christ, who strengthens me.', ref: 'Philippians 4:13' },
    { kind: 'rise', text: 'Walk by the Spirit, and you won’t fulfill the lust of the flesh.', ref: 'Galatians 5:16' },
    { kind: 'rise', text: 'Don’t be conformed to this world, but be transformed by the renewing of your mind.', ref: 'Romans 12:2' },
    { kind: 'mercy', text: 'If we confess our sins, he is faithful and righteous to forgive us the sins, and to cleanse us from all unrighteousness.', ref: '1 John 1:9' },
    { kind: 'mercy', text: 'For a righteous man falls seven times and rises up again.', ref: 'Proverbs 24:16' },
    { kind: 'mercy', text: 'His compassion doesn’t fail. They are new every morning. Great is your faithfulness.', ref: 'Lamentations 3:22–23' },
  ],
  judaism: [
    { kind: 'guard', text: 'Who is mighty? One who conquers his inclination.', ref: 'Pirkei Avot 4:1' },
    { kind: 'guard', text: '…and do not stray after your heart and after your eyes.', ref: 'Numbers 15:39' },
    { kind: 'urge', text: 'One who rules his spirit is better than one who takes a city.', ref: 'Proverbs 16:32' },
    { kind: 'urge', text: 'I created the evil inclination, and I created the Torah as its antidote.', ref: 'Talmud, Kiddushin 30b' },
    { kind: 'rise', text: 'Guard your heart with all diligence, for out of it are the issues of life.', ref: 'Proverbs 4:23' },
    { kind: 'rise', text: 'The greater the person, the greater his inclination.', ref: 'Talmud, Sukkah 52a' },
    { kind: 'mercy', text: 'Create in me a pure heart, O God, and renew a steadfast spirit within me.', ref: 'Psalm 51:12' },
    { kind: 'mercy', text: 'For the righteous one falls seven times and rises again.', ref: 'Proverbs 24:16' },
    { kind: 'mercy', text: 'Though your sins be like scarlet, they shall be as white as snow.', ref: 'Isaiah 1:18' },
  ],
  hinduism: [
    { kind: 'guard', text: 'Dwelling on sense objects, attachment is born; from attachment comes desire; from desire, anger; from anger, delusion — and from delusion the loss of wisdom, and ruin.', ref: 'Bhagavad Gita 2.62–63' },
    { kind: 'guard', text: 'It is desire, it is anger, born of passion — all-devouring and the great sinner. Know this to be the enemy here.', ref: 'Bhagavad Gita 3.37' },
    { kind: 'guard', text: 'Three are the gates of this hell that destroy the self: lust, anger and greed. Therefore abandon these three.', ref: 'Bhagavad Gita 16.21' },
    { kind: 'urge', text: 'The mind is restless and hard to restrain, but it is controlled by constant practice and detachment.', ref: 'Bhagavad Gita 6.35' },
    { kind: 'urge', text: 'When, like the tortoise drawing in its limbs, one withdraws the senses from their objects, his wisdom becomes steady.', ref: 'Bhagavad Gita 2.58' },
    { kind: 'rise', text: 'Lift yourself up by your own self; do not let yourself sink. The self alone is the friend of the self, and the self alone is its enemy.', ref: 'Bhagavad Gita 6.5' },
    { kind: 'rise', text: 'For one who has conquered the mind, the mind is the best of friends; for one who has not, the mind remains the greatest enemy.', ref: 'Bhagavad Gita 6.6' },
    { kind: 'rise', text: 'Therefore, first control the senses, and slay this destroyer of knowledge and wisdom — desire.', ref: 'Bhagavad Gita 3.41' },
    { kind: 'mercy', text: 'Even if one has done great wrong, if he turns to Me with undivided devotion he should be regarded as righteous — he soon becomes virtuous and attains lasting peace.', ref: 'Bhagavad Gita 9.30–31' },
  ],
  buddhism: [
    { kind: 'guard', text: 'As rain breaks through an ill-thatched house, so passion breaks through an untrained mind. As rain does not break through a well-thatched house, so passion does not break through a well-trained mind.', ref: 'Dhammapada 13–14' },
    { kind: 'guard', text: 'From craving springs grief, from craving springs fear. For one wholly free from craving there is no grief — whence then fear?', ref: 'Dhammapada 216' },
    { kind: 'urge', text: 'Mind is the forerunner of all things. Mind is chief; they are mind-made.', ref: 'Dhammapada 1' },
    { kind: 'urge', text: 'Though one should conquer a thousand times a thousand men in battle, he who conquers himself is the greatest warrior.', ref: 'Dhammapada 103' },
    { kind: 'rise', text: 'One is one’s own refuge; who else could be the refuge? With oneself well controlled, one gains a refuge hard to gain.', ref: 'Dhammapada 160' },
    { kind: 'rise', text: 'The craving of one who lives carelessly grows like a creeper.', ref: 'Dhammapada 334' },
    { kind: 'mercy', text: 'One who was heedless before but afterwards is heedless no more lights up this world like the moon freed from a cloud.', ref: 'Dhammapada 172' },
  ],
  sikhism: [
    { kind: 'guard', text: 'Within this body dwell five thieves: lust, anger, greed, attachment and ego.', ref: 'Guru Granth Sahib, Ang 600 (paraphrase)' },
    { kind: 'guard', text: 'See the beautiful women of others as mothers, sisters and daughters.', ref: 'Bhai Gurdas, Vaar 29' },
    { kind: 'urge', text: 'Conquer your own mind, and conquer the world. (Man jeetai jag jeet)', ref: 'Japji Sahib, Pauri 28' },
    { kind: 'rise', text: 'Ego is a chronic disease, but within it lies its own cure.', ref: 'Guru Granth Sahib, Ang 466' },
    { kind: 'rise', text: 'Nanak naam chardi kala — through the Name, may spirits rise ever higher.', ref: 'Ardas' },
    { kind: 'mercy', text: 'Everyone makes mistakes; only the Guru and the Creator do not err.', ref: 'Guru Granth Sahib, Ang 61' },
  ],
  spiritual: [
    { kind: 'guard', text: 'Mastering others is strength. Mastering yourself is true power.', ref: 'Tao Te Ching 33' },
    { kind: 'urge', text: 'Though one should conquer a thousand men in battle, he who conquers himself is the greatest warrior.', ref: 'Dhammapada 103' },
    { kind: 'urge', text: 'The mind is restless and hard to restrain, but it is controlled by constant practice and detachment.', ref: 'Bhagavad Gita 6.35' },
    { kind: 'rise', text: 'You have power over your mind — not outside events. Realize this, and you will find strength.', ref: 'Marcus Aurelius (paraphrase)' },
    { kind: 'rise', text: 'Lift yourself up by your own self; do not let yourself sink.', ref: 'Bhagavad Gita 6.5' },
    { kind: 'mercy', text: 'One who was heedless before but afterwards is heedless no more lights up this world like the moon freed from a cloud.', ref: 'Dhammapada 172' },
  ],
  atheist: SECULAR,
  none: SECULAR,
}

// In-the-moment practice shown in SOS mode
export const PRACTICE = {
  islam: 'Say “A‘ūdhu billāhi min ash-shayṭān ir-rajīm”, make wudu with cold water, and pray two rak‘ahs. Lower your gaze and leave the room.',
  christianity: 'Pray out loud — even one sentence. Read Psalm 51 or 1 Corinthians 10:13, then text a brother or sister in faith.',
  judaism: 'Say the Shema, wash your hands, and open a page of Torah or Tehillim (Psalms). Learning is the antidote.',
  hinduism: 'Do 10 rounds of slow pranayama, then japa — repeat a mantra or the Divine Name on each breath.',
  buddhism: 'Note it: “craving, craving.” Watch it rise and fall without acting. Three mindful breaths at a time.',
  sikhism: 'Do Simran — repeat “Waheguru” with each breath — or recite a pauri of Japji Sahib.',
  spiritual: 'Step outside, look at the sky, and take ten slow breaths. Ask: who do I want to be in one hour?',
  atheist: 'Name it: “this is a craving, not a command.” Move your body, change rooms, and let the wave pass.',
  none: 'Name it: “this is a craving, not a command.” Move your body, change rooms, and let the wave pass.',
}

// Spiritual lens for the "How it works" screen
export const LENS = {
  islam: {
    title: 'The rusting of the heart',
    body: [
      'The Prophet ﷺ taught that when a believer sins, a black spot appears on the heart; if he repents and leaves it, the heart is polished — but if he continues, the spots spread until they cover it (Ibn Majah 4244). Repeated porn use is that slow rusting: the sweetness of salah fades, Qur’an feels heavy, and du‘a feels distant.',
      'Meanwhile time — an amanah you will be asked about — drains into screens. Others are memorising, building careers, serving family, preparing for marriage. Guarding the gaze (24:30) is not only avoiding sin; it protects the heart that carries you forward.',
      'And the door never closes: “Do not despair of the mercy of Allah” (39:53). Every time you lower your gaze for His sake, you polish the heart again.',
    ],
  },
  christianity: {
    title: 'A divided heart',
    body: [
      'Jesus located lust in the heart, not just the act (Matthew 5:28). Hidden habits create a divided life — praising on Sunday, hiding on Monday. That split drains prayer of honesty and fills it with shame, which pulls you away from God exactly when you need Him.',
      'Paul calls the body a temple (1 Corinthians 6:19). Energy, time and attention given to porn are taken from calling, relationships and service — while others grow in gifts you also carry.',
      'But grace is bigger than the habit: “If we confess our sins, he is faithful and righteous to forgive” (1 John 1:9). Confession to God and a trusted brother breaks the secrecy that addiction feeds on.',
    ],
  },
  judaism: {
    title: 'Feeding the yetzer hara',
    body: [
      'The sages teach that the yetzer hara starts as a passing guest and becomes the master of the house. Every time it is fed, it asks for more — exactly how escalation works in the brain.',
      'Shmirat einayim (guarding the eyes) protects your time for Torah, family and purpose. While the habit consumes hours, others are learning, building and doing mitzvot with the same 24 hours.',
      'Teshuvah is always open — “the righteous falls seven times and rises” (Proverbs 24:16). The one who conquers his inclination is called mighty (Avot 4:1).',
    ],
  },
  hinduism: {
    title: 'The chain of the senses',
    body: [
      'The Gita (2.62–63) maps the fall exactly: dwelling on sense objects → attachment → desire → anger → delusion → loss of wisdom. Porn keeps the mind dwelling on sense objects all day.',
      'Kama (lust) is called the great enemy that covers wisdom “as smoke covers fire” (3.38). Energy (ojas) and focus that could power your dharma — study, work, family, sadhana — are spent and leave you dull.',
      'Yet the mind can be trained by abhyasa (practice) and vairagya (detachment) (6.35). Each urge you let pass is a step of sadhana.',
    ],
  },
  buddhism: {
    title: 'Feeding the hungry ghost',
    body: [
      'Craving (tanha) is the root of suffering. Porn is designed to feed craving without ever satisfying it — the more it is fed, the hungrier it grows, “like a creeper” (Dhammapada 334).',
      'Clarity and calm are lost to agitation and restlessness, two of the five hindrances. Meanwhile others cultivate the mind, skills and relationships with the hours you spend chasing the next clip.',
      'Every urge observed without acting is practice: it arises, it passes, and you see it is not you.',
    ],
  },
  sikhism: {
    title: 'The first of the five thieves',
    body: [
      'Gurbani names kaam (lust) first among the five thieves that rob the house of the body. Porn invites that thief in every night, and it steals naam, peace and energy.',
      'A Sikh is called to live as a sant-sipahi — saint and soldier. Time lost to the habit is time not spent in seva, simran, honest work (kirat karni) and family, while others rise in chardi kala.',
      'Bhulan andar sabh ko — everyone errs. Return to the Guru through Ardas and simran, and begin again.',
    ],
  },
  spiritual: {
    title: 'Losing your inner signal',
    body: [
      'Most spiritual traditions agree: what you repeatedly give your attention to, you become. A mind trained on endless stimulation loses stillness, intuition and presence.',
      'The real cost is invisible — the creativity, love and purpose that never get your best energy while others pour theirs into growth.',
      'Every time you let an urge pass, you choose presence over compulsion. That is spiritual practice.',
    ],
  },
  atheist: {
    title: 'Living against your own values',
    body: [
      'You don’t need a religion to see the cost. When behaviour and values don’t match, the mind feels it as cognitive dissonance — that low-level shame, secrecy and self-disrespect.',
      'This life is the one you get. Hours, drive and attention spent on a screen are taken from skills, fitness, relationships and work you would actually be proud of — while others compound theirs.',
      'Integrity is simply doing what you said you’d do. Every urge you outlast is a vote for the person you decided to be.',
    ],
  },
}
LENS.none = LENS.atheist

function hash(str) {
  let h = 0
  for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h
}

const pool = (faith) => SCRIPTURE[faith] ?? SECULAR

// Stable per-day verse (all kinds except mercy)
export function verseOfTheDay(faith, dateKey) {
  const list = pool(faith).filter((v) => v.kind !== 'mercy')
  return list[hash(`${faith}-${dateKey}`) % list.length]
}

// A verse for a specific moment: 'urge' prefers urge+guard verses, 'mercy' prefers mercy verses
export function verseFor(faith, moment, seed = Date.now()) {
  const all = pool(faith)
  const kinds = moment === 'mercy' ? ['mercy'] : moment === 'urge' ? ['urge', 'guard'] : ['rise', 'guard', 'urge']
  const list = all.filter((v) => kinds.includes(v.kind))
  const src = list.length ? list : all
  return src[hash(String(seed)) % src.length]
}
