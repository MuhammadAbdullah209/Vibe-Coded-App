import { useId } from 'react'

// ---------- geometry helpers ----------
function starPoints(n, rOuter, rInner, cx = 60, cy = 60, rot = -90) {
  const pts = []
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? rOuter : rInner
    const a = ((rot + (i * 180) / n) * Math.PI) / 180
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`)
  }
  return pts.join(' ')
}
function polyPoints(n, r, cx = 60, cy = 60, rot = -90) {
  return Array.from({ length: n }, (_, i) => {
    const a = ((rot + (i * 360) / n) * Math.PI) / 180
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`
  }).join(' ')
}

const SHIELD = 'M60 6 L104 20 V56 C104 84 86 104 60 114 C34 104 16 84 16 56 V20 Z'
const SHIELD_IN = 'M60 16 L95 27.5 V57 C95 79 81 95.5 60 104 C39 95.5 25 79 25 57 V27.5 Z'
const SHIELD_SM = 'M60 14 L94 25 V56 C94 80 80 97 60 106 C40 97 26 80 26 56 V25 Z'
const WING_L =
  'M42 44 C30 32 14 30 2 34 C8 39 13 42 18 44 C9 46 4 51 2 56 C11 56 18 56 24 58 C16 62 12 67 11 74 C21 71 31 68 40 64 Z'
const FLAME =
  'M60 3 C71 24 98 36 99 66 C100 94 82 116 60 116 C38 116 20 94 21 66 C22 46 36 38 41 20 C47 31 52 37 58 41 C60 29 61 16 60 3 Z'
const SPARKLE = 'M0 -6 C0.8 -1.2 1.2 -0.8 6 0 C1.2 0.8 0.8 1.2 0 6 C-0.8 1.2 -1.2 0.8 -6 0 C-1.2 -0.8 -0.8 -1.2 0 -6 Z'

// The outer silhouette of each frame — used to clip the animated sheen
function Silhouette({ shape }) {
  switch (shape) {
    case 'shield': return <path d={SHIELD} />
    case 'wingshield': return <path d={SHIELD_SM} />
    case 'medal': return <circle cx="60" cy="60" r="47" />
    case 'star': return <polygon points={starPoints(8, 58, 40)} />
    case 'hex': return <polygon points={polyPoints(6, 56)} />
    case 'wings': return <polygon points={polyPoints(6, 38, 60, 62)} />
    case 'gem': return <polygon points={starPoints(10, 58, 44)} />
    case 'flame': return <path d={FLAME} />
    default: return <circle cx="60" cy="60" r="50" />
  }
}

// ---------- emblems (centered around 60,61) ----------
function Emblem({ type, fill, stroke }) {
  switch (type) {
    case 'lock':
      return (
        <g>
          <path d="M48 58 V50 a12 12 0 0 1 24 0 V58" fill="none" stroke={stroke} strokeWidth="6" strokeLinecap="round" />
          <rect x="42" y="56" width="36" height="28" rx="6" fill={fill} />
          <circle cx="60" cy="67" r="4" fill="#0b1030" />
          <rect x="58" y="68" width="4" height="9" rx="2" fill="#0b1030" />
        </g>
      )
    case 'shield':
      return (
        <g>
          <path d="M60 37 L79 44 V60 C79 73 70 81 60 85 C50 81 41 73 41 60 V44 Z" fill={fill} />
          <path d="M60 45 L71 50 V60 C71 68 66 73 60 76 Z" fill="rgba(255,255,255,0.4)" />
        </g>
      )
    case 'orb':
      return (
        <g>
          <circle cx="60" cy="61" r="20" fill={fill} />
          <circle cx="60" cy="61" r="20" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" />
          <ellipse cx="53" cy="53" rx="8" ry="5" fill="rgba(255,255,255,0.8)" transform="rotate(-30 53 53)" />
        </g>
      )
    case 'star':
      return (
        <g>
          <polygon points={starPoints(5, 25, 10.5, 60, 62)} fill={fill} stroke={stroke} strokeWidth="1" strokeLinejoin="round" />
          <polygon points={starPoints(5, 25, 0, 60, 62)} fill="rgba(255,255,255,0.18)" />
        </g>
      )
    case 'wing':
      return (
        <g>
          <path d="M60 86 L40 46 L52 49 L60 66 L68 49 L80 46 Z" fill={fill} />
          <path d="M60 58 L50 38 L60 42 L70 38 Z" fill={fill} opacity="0.85" />
          <path d="M60 66 L52 49 L60 52 Z" fill="rgba(255,255,255,0.5)" />
        </g>
      )
    case 'diamond':
      return (
        <g>
          <path d="M40 52 L50 39 H70 L80 52 L60 86 Z" fill={fill} />
          <path d="M40 52 H80 M50 39 L56 52 L60 86 M70 39 L64 52 L60 86" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="1.2" />
          <path d="M50 39 L56 52 H40 Z" fill="rgba(255,255,255,0.6)" />
        </g>
      )
    case 'eye':
      return (
        <g>
          <path d="M34 61 Q60 36 86 61 Q60 86 34 61 Z" fill={fill} />
          <circle cx="60" cy="61" r="10" fill="#0b1030" />
          <circle cx="60" cy="61" r="5" fill={stroke} />
          <circle cx="56" cy="57" r="2.5" fill="#fff" />
        </g>
      )
    case 'check':
      return (
        <g>
          <circle cx="60" cy="61" r="23" fill={fill} />
          <path d="M48 62 L57 71 L74 52" fill="none" stroke="#0b1030" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )
    case 'fist':
      return (
        <g fill="none" stroke={fill} strokeWidth="7" strokeLinecap="round">
          <path d="M53 47 L45 47 A10 10 0 0 0 45 67 L52 67" transform="rotate(-25 50 57)" />
          <path d="M67 55 L75 55 A10 10 0 0 1 75 75 L68 75" transform="rotate(-25 70 65)" />
          <path d="M58 52 L61 46 M62 70 L66 66 M56 62 L52 64" stroke={stroke} strokeWidth="2.5" />
        </g>
      )
    case 'seven':
      return (
        <text x="60" y="78" textAnchor="middle" fontFamily="Orbitron, sans-serif" fontWeight="900" fontSize="44" fill={fill}>
          7
        </text>
      )
    case 'crown':
      return (
        <g>
          <path d="M38 76 L36 46 L49 58 L60 38 L71 58 L84 46 L82 76 Z" fill={fill} strokeLinejoin="round" />
          <rect x="38" y="78" width="44" height="6" rx="2" fill={fill} />
          <circle cx="60" cy="38" r="3.5" fill="#fff" />
          <circle cx="36" cy="46" r="3" fill="#fff" />
          <circle cx="84" cy="46" r="3" fill="#fff" />
          <circle cx="60" cy="66" r="4" fill={stroke} />
        </g>
      )
    case 'flame':
      return (
        <g>
          <path d="M60 34 C67 47 79 53 77 68 C76 80 68 87 60 87 C52 87 44 80 43 68 C42 58 50 53 52 45 C55 51 57 54 60 56 C62 49 62 42 60 34 Z" fill={fill} />
          <path d="M60 60 C64 66 68 70 67 76 C66 81 63 83 60 83 C57 83 54 81 53 76 C52 71 57 67 60 60 Z" fill="#fff" opacity="0.85" />
        </g>
      )
    case 'bolt':
      return <path d="M66 34 L45 65 H58 L53 88 L76 55 H63 Z" fill={fill} strokeLinejoin="round" />
    case 'sun':
      return (
        <g>
          <polygon points={starPoints(12, 26, 15, 60, 61)} fill={fill} />
          <circle cx="60" cy="61" r="12" fill="#fff" opacity="0.9" />
          <circle cx="60" cy="61" r="7" fill={stroke} />
        </g>
      )
    case 'scroll':
      return (
        <g>
          <rect x="42" y="40" width="36" height="44" rx="5" fill={fill} />
          <path d="M48 52 H72 M48 60 H72 M48 68 H64" stroke="#0b1030" strokeWidth="3" strokeLinecap="round" />
        </g>
      )
    case 'quill':
      return (
        <g>
          <path d="M78 36 C62 40 50 54 46 74 L50 76 C56 60 66 50 78 36 Z" fill={fill} />
          <path d="M78 36 C74 52 64 66 50 76 L46 74 C56 64 68 52 78 36 Z" fill={fill} opacity="0.7" />
          <path d="M46 74 L42 86" stroke={fill} strokeWidth="3" strokeLinecap="round" />
          <path d="M40 87 H70" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )
    case 'sword':
      return (
        <g>
          <path d="M60 32 L66 40 V72 H54 V40 Z" fill={fill} />
          <path d="M60 34 V70" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" />
          <rect x="46" y="72" width="28" height="5" rx="2.5" fill={fill} />
          <rect x="57" y="77" width="6" height="10" rx="2" fill={stroke} />
          <circle cx="60" cy="89" r="3.5" fill={fill} />
        </g>
      )
    case 'moon':
      return (
        <g>
          <path d="M70 38 A24 24 0 1 0 82 70 A19 19 0 1 1 70 38 Z" fill={fill} />
          <path d={SPARKLE} transform="translate(72 52) scale(0.9)" fill="#fff" />
          <path d={SPARKLE} transform="translate(80 40) scale(0.55)" fill="#fff" />
        </g>
      )
    default:
      return null
  }
}

// ---------- frames ----------
function Frame({ shape, ids, colors, accent }) {
  const main = `url(#${ids.main})`
  const rim = `url(#${ids.rim})`
  const inner = `url(#${ids.inner})`
  const bevel = `url(#${ids.bevel})`
  switch (shape) {
    case 'shield':
      return (
        <g>
          <path d={SHIELD} fill={rim} />
          <path d={SHIELD} fill="none" stroke={bevel} strokeWidth="1.6" />
          <path d={SHIELD_IN} fill={inner} />
          <path d={SHIELD_IN} fill="none" stroke={accent} strokeOpacity="0.55" strokeWidth="1" />
          <path d="M60 22 L90 32 V57 C90 76 78 90 60 98" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        </g>
      )
    case 'wingshield':
      return (
        <g>
          <path d={WING_L} fill={main} transform="translate(4 6)" />
          <path d={WING_L} fill={main} transform="translate(116 6) scale(-1 1)" />
          <path d={WING_L} fill="none" stroke={bevel} strokeWidth="0.8" transform="translate(4 6)" />
          <path d={WING_L} fill="none" stroke={bevel} strokeWidth="0.8" transform="translate(116 6) scale(-1 1)" />
          <path d={SHIELD_SM} fill={rim} />
          <path d={SHIELD_SM} fill="none" stroke={bevel} strokeWidth="1.5" />
          <path d="M60 23 L86 31 V57 C86 75 76 88 60 95 C44 88 34 75 34 57 V31 Z" fill={inner} />
          <path d="M60 23 L86 31 V57 C86 75 76 88 60 95 C44 88 34 75 34 57 V31 Z" fill="none" stroke={accent} strokeOpacity="0.5" />
        </g>
      )
    case 'medal':
      return (
        <g>
          <path d="M40 92 L30 116 L42 110 L48 120 L56 98 Z" fill={accent} opacity="0.85" />
          <path d="M80 92 L90 116 L78 110 L72 120 L64 98 Z" fill={accent} opacity="0.65" />
          <circle cx="60" cy="60" r="50" fill={rim} />
          <circle cx="60" cy="60" r="50" fill="none" stroke={bevel} strokeWidth="1.6" />
          <circle cx="60" cy="60" r="43" fill={main} opacity="0.35" />
          <circle cx="60" cy="60" r="39" fill={inner} />
          <circle cx="60" cy="60" r="39" fill="none" stroke={accent} strokeOpacity="0.6" strokeWidth="1" />
          <circle cx="60" cy="60" r="45.5" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.8" strokeDasharray="1 3.2" />
        </g>
      )
    case 'star':
      return (
        <g>
          <polygon points={starPoints(8, 58, 40)} fill={rim} strokeLinejoin="round" />
          <polygon points={starPoints(8, 58, 40)} fill="none" stroke={bevel} strokeWidth="1.4" strokeLinejoin="round" />
          <polygon points={starPoints(8, 52, 0)} fill="rgba(255,255,255,0.07)" />
          <circle cx="60" cy="60" r="35" fill={inner} />
          <circle cx="60" cy="60" r="35" fill="none" stroke={accent} strokeOpacity="0.7" strokeWidth="1.2" />
          <circle cx="60" cy="60" r="30" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="0.8" />
        </g>
      )
    case 'hex':
      return (
        <g>
          <polygon points={polyPoints(6, 56)} fill={rim} strokeLinejoin="round" />
          <polygon points={polyPoints(6, 56)} fill="none" stroke={bevel} strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points={polyPoints(6, 46)} fill={inner} />
          <polygon points={polyPoints(6, 46)} fill="none" stroke={accent} strokeOpacity="0.6" strokeWidth="1" />
          <polygon points={polyPoints(6, 51)} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="0.8" />
        </g>
      )
    case 'wings':
      return (
        <g>
          <path d={WING_L} fill={main} transform="translate(0 2) scale(1.05)" />
          <path d={WING_L} fill={main} transform="translate(120 2) scale(-1.05 1.05)" />
          <path d={WING_L} fill="none" stroke={bevel} strokeWidth="0.8" transform="translate(0 2) scale(1.05)" />
          <path d={WING_L} fill="none" stroke={bevel} strokeWidth="0.8" transform="translate(120 2) scale(-1.05 1.05)" />
          <path d={WING_L} fill="rgba(255,255,255,0.22)" transform="translate(10 14) scale(0.85)" />
          <path d={WING_L} fill="rgba(255,255,255,0.22)" transform="translate(110 14) scale(-0.85 0.85)" />
          <polygon points={polyPoints(6, 38, 60, 62)} fill={rim} />
          <polygon points={polyPoints(6, 38, 60, 62)} fill="none" stroke={bevel} strokeWidth="1.4" />
          <polygon points={polyPoints(6, 31, 60, 62)} fill={inner} />
          <polygon points="60,6 66,20 60,26 54,20" fill={rim} />
        </g>
      )
    case 'gem':
      return (
        <g>
          <polygon points={starPoints(10, 58, 44)} fill={rim} strokeLinejoin="round" />
          <polygon points={starPoints(10, 58, 44)} fill="none" stroke={bevel} strokeWidth="1.2" strokeLinejoin="round" />
          <polygon points={starPoints(10, 52, 0, 60, 60, -72)} fill="rgba(255,255,255,0.08)" />
          <circle cx="60" cy="60" r="39" fill={inner} />
          <circle cx="60" cy="60" r="39" fill="none" stroke={accent} strokeWidth="1.5" />
          <circle cx="60" cy="60" r="34" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="0.8" strokeDasharray="1 3" />
        </g>
      )
    case 'flame':
      return (
        <g>
          <path d={FLAME} fill={rim} />
          <path d={FLAME} fill="none" stroke={bevel} strokeWidth="1.4" />
          <circle cx="60" cy="72" r="32" fill={inner} />
          <circle cx="60" cy="72" r="32" fill="none" stroke={accent} strokeOpacity="0.6" strokeWidth="1" />
        </g>
      )
    case 'chain':
      return (
        <g>
          <circle cx="60" cy="60" r="54" fill="none" stroke={accent} strokeWidth="2" opacity="0.6" />
          <circle cx="60" cy="60" r="50" fill={rim} />
          <circle cx="60" cy="60" r="50" fill="none" stroke={bevel} strokeWidth="1.4" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i * 30 * Math.PI) / 180
            const x = 60 + 43 * Math.cos(a)
            const y = 60 + 43 * Math.sin(a)
            return (
              <ellipse key={i} cx={x} cy={y} rx="7" ry="4" fill="none" stroke={colors[0]} strokeWidth="2.4"
                transform={`rotate(${i * 30 + 90 + (i % 2 ? 90 : 0)} ${x} ${y})`} />
            )
          })}
          <circle cx="60" cy="60" r="33" fill={inner} />
          <path d="M30 40 L46 52 L42 60 L54 70 M92 78 L78 70 L82 62 L70 56" stroke={accent} strokeWidth="1.2" fill="none" opacity="0.8" />
        </g>
      )
    default:
      return <circle cx="60" cy="60" r="50" fill={main} />
  }
}

const EMBLEM_POS = {
  flame: { cy: 72, k: 0.82 },
  wings: { cy: 62, k: 0.72 },
  wingshield: { cy: 60, k: 0.84 },
  chain: { cy: 60, k: 0.78 },
  star: { cy: 60, k: 0.86 },
  medal: { cy: 60, k: 0.92 },
}

const SPARKLES = [
  [18, 22, 1.1, 0],
  [102, 30, 0.8, 0.7],
  [96, 98, 1, 1.3],
  [22, 92, 0.7, 2],
]

const RANK = { common: 0, rare: 1, epic: 2, legendary: 3, mythic: 4 }

export default function BadgeIcon({ design, size = 96, locked = false, glow = true, rarity = 'rare', className = '' }) {
  const raw = useId().replace(/[^a-zA-Z0-9]/g, '')
  const ids = {
    main: `m${raw}`, rim: `r${raw}`, inner: `i${raw}`, emb: `e${raw}`, shine: `s${raw}`,
    bevel: `b${raw}`, clip: `c${raw}`, sheen: `h${raw}`, shadow: `d${raw}`,
  }
  const { shape, colors, accent, emblem } = design
  const pos = EMBLEM_POS[shape] ?? { cy: 61, k: 1 }
  const r = RANK[rarity] ?? 1
  const live = !locked

  return (
    <div className={`relative inline-block shrink-0 ${className}`} style={{ width: size, height: size }}>
      {glow && live && (
        <div className="absolute inset-[14%] rounded-full blur-xl anim-glow" style={{ background: accent, opacity: 0.45 + r * 0.05 }} />
      )}
      <svg
        viewBox="0 0 120 120"
        width={size}
        height={size}
        className="relative overflow-visible"
        style={{
          filter: locked ? 'grayscale(1) brightness(0.32) contrast(1.15)' : `drop-shadow(0 6px 14px ${accent}55)`,
        }}
      >
        <defs>
          <linearGradient id={ids.main} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={colors[0]} />
            <stop offset="0.5" stopColor={colors[1]} />
            <stop offset="1" stopColor={colors[2]} />
          </linearGradient>
          {/* brushed-metal rim */}
          <linearGradient id={ids.rim} x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0" stopColor={colors[0]} />
            <stop offset="0.22" stopColor={colors[1]} />
            <stop offset="0.45" stopColor={colors[2]} />
            <stop offset="0.62" stopColor={colors[1]} />
            <stop offset="0.8" stopColor={colors[0]} />
            <stop offset="1" stopColor={colors[2]} />
          </linearGradient>
          <linearGradient id={ids.bevel} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.15" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.6" />
          </linearGradient>
          <radialGradient id={ids.inner} cx="0.5" cy="0.3" r="0.8">
            <stop offset="0" stopColor={colors[1]} />
            <stop offset="0.55" stopColor={colors[2]} />
            <stop offset="1" stopColor="#04060d" />
          </radialGradient>
          <linearGradient id={ids.emb} x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.4" stopColor={colors[0]} />
            <stop offset="1" stopColor={accent} />
          </linearGradient>
          <linearGradient id={ids.shine} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.4" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={ids.sheen} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <clipPath id={ids.clip}>
            <Silhouette shape={shape} />
          </clipPath>
          <filter id={ids.shadow} x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="1.6" stdDeviation="1.4" floodColor="#000" floodOpacity="0.55" />
            <feDropShadow dx="0" dy="0" stdDeviation="2.2" floodColor={accent} floodOpacity={live ? 0.55 : 0} />
          </filter>
        </defs>

        {/* legendary+ orbit ring */}
        {live && r >= 3 && (
          <g opacity="0.75">
            <circle cx="60" cy="60" r="59" fill="none" stroke={accent} strokeWidth="0.8" strokeDasharray="2 6 14 6" />
            <animateTransform attributeName="transform" type="rotate" from="0 60 60" to="360 60 60" dur="16s" repeatCount="indefinite" />
          </g>
        )}

        <Frame shape={shape} ids={ids} colors={colors} accent={accent} />

        <g filter={`url(#${ids.shadow})`} transform={`translate(60 ${pos.cy}) scale(${pos.k}) translate(-60 -61)`}>
          <Emblem type={emblem} fill={`url(#${ids.emb})`} stroke={accent} />
        </g>

        {/* glossy top highlight + animated sheen sweep, clipped to the badge */}
        <g clipPath={`url(#${ids.clip})`}>
          <ellipse cx="60" cy="26" rx="44" ry="20" fill={`url(#${ids.shine})`} opacity="0.55" />
          {live && (
            <rect x="-60" y="-20" width="36" height="160" fill={`url(#${ids.sheen})`} transform="rotate(20 60 60)" opacity={0.5 + r * 0.1}>
              <animate attributeName="x" values="-80;160;160" keyTimes="0;0.45;1" dur={`${5.5 - r * 0.5}s`} repeatCount="indefinite" />
            </rect>
          )}
        </g>

        {/* twinkling sparkles for epic+ */}
        {live &&
          r >= 2 &&
          SPARKLES.slice(0, r).map(([x, y, k, delay], i) => (
            <path key={i} d={SPARKLE} transform={`translate(${x} ${y}) scale(${k})`} fill="#fff" opacity="0">
              <animate attributeName="opacity" values="0;1;0" dur="2.4s" begin={`${delay}s`} repeatCount="indefinite" />
            </path>
          ))}
      </svg>

      {locked && (
        <div className="absolute inset-0 flex items-center justify-center">
          <svg viewBox="0 0 24 24" width={size * 0.26} height={size * 0.26} className="opacity-80">
            <path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="#94a3b8" strokeWidth="2.2" strokeLinecap="round" />
            <rect x="4.5" y="10" width="15" height="11" rx="2.5" fill="#64748b" />
          </svg>
        </div>
      )}
    </div>
  )
}
