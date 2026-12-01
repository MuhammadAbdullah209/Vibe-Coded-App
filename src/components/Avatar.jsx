import { useId } from 'react'

// The hero evolves with each stage: chained & hooded → armored → winged & haloed.
const LOOKS = [
  { name: 'The Bound', skin: '#4b5060', cloth: ['#272c3a', '#0d1018'], trim: '#3f4656', eyes: '#ef4444', aura: '#ef4444', auraOp: 0.18 },
  { name: 'The Awakened', skin: '#b98b6e', cloth: ['#9a3412', '#3b1306'], trim: '#fb923c', eyes: '#fed7aa', aura: '#f97316', auraOp: 0.25 },
  { name: 'The Squire', skin: '#c99a7a', cloth: ['#e2e8f0', '#334155'], trim: '#f59e0b', eyes: '#fcd34d', aura: '#f59e0b', auraOp: 0.3 },
  { name: 'The Knight', skin: '#c99a7a', cloth: ['#fef08a', '#854d0e'], trim: '#fde047', eyes: '#fef9c3', aura: '#eab308', auraOp: 0.35, cape: '#7f1d1d' },
  { name: 'The Paladin', skin: '#c99a7a', cloth: ['#f0fdf4', '#047857'], trim: '#4ade80', eyes: '#dcfce7', aura: '#4ade80', auraOp: 0.42, cape: '#064e3b' },
  { name: 'The Ascended', skin: '#d4a98a', cloth: ['#f0fdff', '#0e7490'], trim: '#67e8f9', eyes: '#ffffff', aura: '#22d3ee', auraOp: 0.5, cape: '#164e63' },
]

export const avatarTitle = (level) => LOOKS[level]?.name ?? 'Hero'

const WING = 'M92 150 C70 120 40 96 6 92 C20 104 28 112 34 120 C16 120 6 128 2 138 C18 136 30 138 40 142 C24 148 16 158 14 170 C34 160 52 156 72 160 C60 168 56 176 56 186 C72 176 84 166 96 160 Z'

export default function Avatar({ level = 0, size = 160, className = '' }) {
  const L = Math.max(0, Math.min(5, level))
  const look = LOOKS[L]
  const raw = useId().replace(/[^a-zA-Z0-9]/g, '')
  const id = (k) => `${k}${raw}`
  const hunch = L === 0 ? 7 : L === 1 ? 3 : 0
  const armor = L >= 2
  const helmet = L >= 3

  return (
    <div className={`relative inline-block ${className}`} style={{ width: size, height: size * 1.1 }}>
      <svg viewBox="0 0 200 220" width={size} height={size * 1.1} className="overflow-visible">
        <defs>
          <radialGradient id={id('aura')} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={look.aura} stopOpacity={look.auraOp * 1.6} />
            <stop offset="0.6" stopColor={look.aura} stopOpacity={look.auraOp * 0.6} />
            <stop offset="1" stopColor={look.aura} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={id('cloth')} x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor={look.cloth[0]} />
            <stop offset="1" stopColor={look.cloth[1]} />
          </linearGradient>
          <linearGradient id={id('metal')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.35" stopColor={look.cloth[0]} />
            <stop offset="0.7" stopColor={look.cloth[1]} />
            <stop offset="1" stopColor={look.cloth[0]} />
          </linearGradient>
          <linearGradient id={id('wing')} x1="1" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={look.cloth[0]} />
            <stop offset="1" stopColor={look.aura} stopOpacity="0.5" />
          </linearGradient>
          <filter id={id('glow')} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* aura */}
        <circle cx="100" cy="118" r="100" fill={`url(#${id('aura')})`}>
          <animate attributeName="r" values="94;102;94" dur="4s" repeatCount="indefinite" />
        </circle>

        {/* light rays for top stages */}
        {L >= 4 && (
          <g opacity="0.35">
            {Array.from({ length: 12 }, (_, i) => (
              <path key={i} d="M100 110 L96 10 L104 10 Z" fill={look.aura} transform={`rotate(${i * 30} 100 110)`} />
            ))}
            <animateTransform attributeName="transform" type="rotate" from="0 100 110" to="360 100 110" dur="40s" repeatCount="indefinite" />
          </g>
        )}

        {/* wings */}
        {L >= 4 && (
          <g opacity="0.95">
            <path d={WING} fill={`url(#${id('wing')})`} stroke={look.trim} strokeOpacity="0.6" />
            <path d={WING} fill={`url(#${id('wing')})`} stroke={look.trim} strokeOpacity="0.6" transform="translate(200 0) scale(-1 1)" />
          </g>
        )}

        {/* cape */}
        {look.cape && <path d="M46 160 Q100 140 154 160 L176 222 H24 Z" fill={look.cape} />}

        <g transform={`translate(0 ${hunch})`}>
          {/* torso */}
          <path d="M28 222 C28 176 52 150 100 145 C148 150 172 176 172 222 Z" fill={`url(#${id('cloth')})`} />

          {/* L0 chains across the body */}
          {L === 0 && (
            <g stroke="#6b7280" strokeWidth="3" fill="none">
              {Array.from({ length: 9 }, (_, i) => (
                <ellipse key={i} cx={46 + i * 14} cy={170 + i * 4.5} rx="7" ry="4" transform={`rotate(${i % 2 ? 90 : 18} ${46 + i * 14} ${170 + i * 4.5})`} />
              ))}
              {Array.from({ length: 9 }, (_, i) => (
                <ellipse key={`b${i}`} cx={154 - i * 14} cy={186 + i * 4} rx="7" ry="4" transform={`rotate(${i % 2 ? 90 : -18} ${154 - i * 14} ${186 + i * 4})`} />
              ))}
            </g>
          )}

          {/* L1 leather strap + broken chain */}
          {L === 1 && (
            <g>
              <path d="M58 158 L148 210 L140 220 L50 168 Z" fill="#451a03" />
              <circle cx="100" cy="186" r="7" fill={look.trim} />
              <g stroke="#9ca3af" strokeWidth="2.6" fill="none">
                <ellipse cx="44" cy="176" rx="6" ry="3.5" transform="rotate(70 44 176)" />
                <ellipse cx="40" cy="188" rx="6" ry="3.5" />
                <path d="M36 196 L32 202" />
              </g>
            </g>
          )}

          {/* chest armor */}
          {armor && (
            <g>
              <path d="M66 156 Q100 146 134 156 L128 204 L100 218 L72 204 Z" fill={`url(#${id('metal')})`} stroke={look.trim} strokeWidth="1.5" />
              <path d="M100 152 V214" stroke="rgba(0,0,0,0.25)" strokeWidth="1.5" />
              <g filter={`url(#${id('glow')})`}>
                {L === 2 && <circle cx="100" cy="182" r="9" fill={look.trim} />}
                {L === 3 && <path d="M100 168 L104 178 L115 179 L107 186 L110 197 L100 191 L90 197 L93 186 L85 179 L96 178 Z" fill={look.trim} />}
                {L === 4 && <path d="M100 198 L86 172 L94 174 L100 186 L106 174 L114 172 Z" fill={look.trim} />}
                {L === 5 && (
                  <g>
                    <path d="M88 176 L94 168 H106 L112 176 L100 196 Z" fill={look.trim} />
                    <path d="M88 176 H112" stroke="#fff" strokeWidth="1" />
                  </g>
                )}
              </g>
              {/* pauldrons */}
              <ellipse cx="54" cy="166" rx="22" ry="14" fill={`url(#${id('metal')})`} stroke={look.trim} strokeWidth="1.5" transform="rotate(-18 54 166)" />
              <ellipse cx="146" cy="166" rx="22" ry="14" fill={`url(#${id('metal')})`} stroke={look.trim} strokeWidth="1.5" transform="rotate(18 146 166)" />
            </g>
          )}

          {/* neck + head */}
          <rect x="88" y="120" width="24" height="30" rx="8" fill={look.skin} />
          <ellipse cx="100" cy="100" rx="27" ry="31" fill={look.skin} />

          {/* L0 hood */}
          {L === 0 && (
            <g>
              <path d="M60 128 C54 70 76 54 100 54 C124 54 146 70 140 128 C130 116 124 100 124 96 C124 78 114 72 100 72 C86 72 76 78 76 96 C76 100 70 116 60 128 Z" fill="#141824" />
              <ellipse cx="100" cy="104" rx="24" ry="26" fill="#000" opacity="0.45" />
            </g>
          )}

          {/* hair for unhelmeted stages */}
          {(L === 1 || L === 2) && <path d="M73 96 C70 70 84 64 100 64 C118 64 132 72 127 96 C122 82 112 78 100 78 C88 78 78 82 73 96 Z" fill="#1c1410" />}

          {/* helmet */}
          {helmet && (
            <g>
              <path d="M70 104 C68 70 84 60 100 60 C116 60 132 70 130 104 L124 108 C124 92 114 86 100 86 C86 86 76 92 76 108 Z" fill={`url(#${id('metal')})`} stroke={look.trim} strokeWidth="1.5" />
              <path d="M100 60 C96 48 98 40 100 34 C102 40 104 48 100 60 Z" fill={look.trim} />
              {L === 5 && <path d="M100 66 L105 74 L100 82 L95 74 Z" fill="#fff" filter={`url(#${id('glow')})`} />}
            </g>
          )}

          {/* eyes */}
          <g filter={`url(#${id('glow')})`}>
            <ellipse cx="90" cy="102" rx={L === 0 ? 3.2 : 4} ry={L === 0 ? 1.6 : 2.4} fill={look.eyes} />
            <ellipse cx="110" cy="102" rx={L === 0 ? 3.2 : 4} ry={L === 0 ? 1.6 : 2.4} fill={look.eyes} />
          </g>
          {L >= 1 && <path d="M92 116 Q100 120 108 116" stroke="rgba(0,0,0,0.35)" strokeWidth="2" fill="none" strokeLinecap="round" />}

          {/* halo */}
          {L === 5 && (
            <ellipse cx="100" cy="44" rx="30" ry="7" fill="none" stroke="#a5f3fc" strokeWidth="3.5" filter={`url(#${id('glow')})`}>
              <animate attributeName="cy" values="44;40;44" dur="3s" repeatCount="indefinite" />
            </ellipse>
          )}
        </g>

        {/* floating particles */}
        {L >= 3 &&
          Array.from({ length: L * 2 }, (_, i) => {
            const x = 20 + ((i * 37) % 160)
            return (
              <circle key={i} cx={x} cy="200" r={1.2 + (i % 3) * 0.6} fill={look.aura}>
                <animate attributeName="cy" values="210;20" dur={`${4 + (i % 4)}s`} begin={`${i * 0.6}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="0;1;0" dur={`${4 + (i % 4)}s`} begin={`${i * 0.6}s`} repeatCount="indefinite" />
              </circle>
            )
          })}
      </svg>
    </div>
  )
}
