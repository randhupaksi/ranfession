import type { CSSProperties } from 'react'

// These ornaments only mount after the reader explicitly opens the confession.
export function ConfessionBloom() {
  return (
    <div className="confession-bloom" aria-hidden="true">
      <svg className="bloom-halo" viewBox="0 0 640 500" fill="none">
        <path
          pathLength="1"
          d="M320 405C270 367 80 250 142 139C197 43 289 96 320 163C351 96 443 43 498 139C560 250 370 367 320 405Z"
        />
        <path pathLength="1" d="M320 432C230 389 43 243 115 120M320 432C410 389 597 243 525 120" />
        <path pathLength="1" d="M90 340Q15 267 58 190M550 340Q625 267 582 190" />
      </svg>
      {Array.from({ length: 12 }, (_, i) => (
        <span
          className="bloom-petal"
          key={`petal-${i}`}
          style={
            {
              '--petal-x': `${[6, 16, 29, 71, 84, 94, 4, 96, 14, 86, 31, 69][i]}%`,
              '--petal-y': `${[22, 12, 5, 5, 12, 22, 65, 65, 88, 88, 96, 96][i]}%`,
              '--petal-turn': `${i * 37}deg`,
            } as CSSProperties
          }
        >
          <i data-ambient="petal" />
        </span>
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <svg className={`bloom-heart bloom-heart-${i}`} viewBox="0 0 80 80" fill="none" key={i}>
          <g data-ambient={i % 2 ? 'hover' : 'pulse'}>
            <path
              pathLength="1"
              d="M40 61C29 52 9 38 16 24C23 11 36 19 40 27C44 19 57 11 64 24C71 38 51 52 40 61Z"
            />
            <path pathLength="1" d="M40 63Q35 78 23 76" />
          </g>
        </svg>
      ))}
      <span className="bloom-star bloom-star-a">
        <span data-ambient="sparkle">✧</span>
      </span>
      <span className="bloom-star bloom-star-b">
        <span data-ambient="sparkle">✧</span>
      </span>
      <span className="bloom-star bloom-star-c">
        <span data-ambient="sparkle">✦</span>
      </span>
      <span className="bloom-star bloom-star-d">
        <span data-ambient="sparkle">✦</span>
      </span>
      <svg className="bloom-ribbon" viewBox="0 0 500 70" fill="none">
        <g data-ambient="ribbon">
          <path
            pathLength="1"
            d="M10 44C99 3 158 64 246 35C279 20 261 4 250 24C239 4 221 20 246 35C339 65 401 2 490 44M35 57Q132 29 218 49M282 49Q368 29 465 57"
          />
        </g>
      </svg>
    </div>
  )
}
