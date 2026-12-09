import { useId, useRef } from 'react'
import { storyConfig } from '../content/story'
import { useBouquetMotion } from '../hooks/useStoryMotion'
import '../flower-finale.css'

const flowers = [
  { x: 169, y: 296, size: 0.7, turn: -22 },
  { x: 265, y: 216, size: 0.85, turn: -14 },
  { x: 365, y: 125, size: 1.02, turn: 3 },
  { x: 493, y: 248, size: 0.9, turn: 18 },
  { x: 566, y: 360, size: 0.58, turn: 28 },
  { x: 258, y: 391, size: 0.64, turn: -26 },
  { x: 433, y: 390, size: 0.64, turn: 12 },
]
const petals = [
  'M0 10C-29-8-35-52-17-76C-5-94 14-91 25-72C43-41 24-7 0 10Z',
  'M0 10C-36 12-85-20-83-51C-82-77-56-69-35-49C-14-30-1-10 0 10Z',
  'M0 10C36 12 85-20 83-51C82-77 56-69 35-49C14-30 1-10 0 10Z',
  'M2 11C-31 24-86 4-103-24C-119-51-84-50-58-36C-31-22-14-9 2 11Z',
  'M-2 11C31 24 86 4 103-24C119-51 84-50 58-36C31-22 14-9-2 11Z',
]

export function FlowerFinale({ reduced }: { reduced: boolean }) {
  const root = useRef<HTMLElement>(null)
  const replay = useBouquetMotion(root, reduced)
  const id = useId().replace(/:/g, '')
  return (
    <section className="flower-finale" id="bouquet" ref={root} aria-labelledby="bouquet-heading">
      <div className="bouquet-copy">
        <p className="scene-eyebrow">{storyConfig.bouquet.label}</p>
        <h2 id="bouquet-heading">
          {storyConfig.bouquet.heading}
          <br />
          <em>{storyConfig.bouquet.emphasis}</em>
        </h2>
      </div>
      <div
        className="bouquet-stage"
        role="img"
        aria-label="Seven luminous mint and ivory cup-shaped flowers growing in a garden of curved leaves and grasses."
      >
        <div className="bouquet-light" />
        <svg className="bouquet-garden" viewBox="0 0 720 800" fill="none" aria-hidden="true">
          <defs>
            <linearGradient
              id={`${id}-stem`}
              x1="360"
              y1="780"
              x2="340"
              y2="140"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#102e2d" />
              <stop offset="0.5" stopColor="#248c85" />
              <stop offset="1" stopColor="#91d9bd" />
            </linearGradient>
            <linearGradient
              id={`${id}-leaf`}
              x1="0"
              y1="0"
              x2="95"
              y2="-65"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#102e32" />
              <stop offset="0.48" stopColor="#237b79" />
              <stop offset="0.78" stopColor="#58b8a3" />
              <stop offset="1" stopColor="#b6d7a8" />
            </linearGradient>
            {[false, true].map(ivory => (
              <linearGradient
                id={`${id}-${ivory ? 'ivory' : 'mint'}`}
                key={String(ivory)}
                x1="0.4"
                y1="1"
                x2="0.6"
                y2="0"
              >
                <stop stopColor={ivory ? '#569d88' : '#178c8c'} />
                <stop offset="0.45" stopColor={ivory ? '#bdd8b7' : '#70d6c5'} />
                <stop offset="1" stopColor={ivory ? '#fff2cf' : '#cef4df'} />
              </linearGradient>
            ))}
            <linearGradient id={`${id}-grass`}>
              <stop stopColor="#123d33" />
              <stop offset="0.5" stopColor="#499973" />
              <stop offset="1" stopColor="#a1bd75" />
            </linearGradient>
            <radialGradient id={`${id}-gold`}>
              <stop stopColor="#fff9cb" />
              <stop offset="0.65" stopColor="#f3d980" />
              <stop offset="1" stopColor="#c09340" />
            </radialGradient>
          </defs>
          <ellipse cx="360" cy="760" rx="190" ry="22" className="bouquet-shadow" />
          <g
            className="bouquet-grasses"
            stroke={`url(#${id}-stem)`}
            strokeWidth="2.5"
            strokeLinecap="round"
          >
            <path
              className="bouquet-stem"
              pathLength="1"
              d="M228 752Q81 535 100 278M264 752Q70 552 63 398M465 752Q631 477 622 260M490 752Q642 593 662 429"
            />
          </g>
          {Array.from({ length: 12 }, (_, n) => (
            <g
              transform={`translate(${170 + n * 34} ${744 + (n % 3) * 6}) scale(${n % 2 ? -1 : 1} 1)`}
              key={`grass-${n}`}
            >
              <path
                className="bouquet-leaf garden-blade"
                d={`M0 0Q${-15 - (n % 3) * 11} -${100 + (n % 4) * 37} ${-70 - (n % 3) * 21} -${170 + (n % 4) * 55}Q${-19 - (n % 4) * 11} -${100 + (n % 3) * 20} 0 0Z`}
                fill={`url(#${id}-grass)`}
              />
            </g>
          ))}
          {flowers.map((flower, index) => (
            <g className="bouquet-stalk" key={index}>
              <path
                className="bouquet-stem"
                pathLength="1"
                d={`M${333 + index * 9} 750Q${flower.x + (360 - flower.x) * 0.2} 555 ${flower.x} ${flower.y + 7}`}
                stroke={`url(#${id}-stem)`}
                strokeWidth={index === 2 ? 6 : 4.5}
                strokeLinecap="round"
              />
              {[0, 1, 2].map(side => {
                const t = 0.29 + side * 0.18 + (index % 3) * 0.04
                const x =
                  (1 - t) ** 2 * (333 + index * 9) +
                  2 * (1 - t) * t * (flower.x + (360 - flower.x) * 0.2) +
                  t ** 2 * flower.x
                const y = (1 - t) ** 2 * 750 + 2 * (1 - t) * t * 555 + t ** 2 * (flower.y + 7)
                return (
                  <g
                    transform={`translate(${x} ${y}) scale(${(index + side) % 2 ? -1 : 1} 1) rotate(${-8 - (index % 3) * 9})`}
                    key={side}
                  >
                    <g className="bouquet-leaf">
                      <path d="M0 0C9-49 54-92 106-70C62-80 69-12 0 0Z" fill={`url(#${id}-leaf)`} />
                      <path
                        d="M0 0Q42-55 98-71"
                        stroke="#b3e4ce"
                        strokeOpacity="0.25"
                        strokeWidth="0.8"
                      />
                    </g>
                  </g>
                )
              })}
              <g
                transform={`translate(${flower.x} ${flower.y}) rotate(${flower.turn}) scale(${flower.size})`}
              >
                <g className="bouquet-flower">
                  <path d="M-17 7Q0 33 17 7L3 20Z" fill="#3d9f8d" />
                  {petals.slice(0, 3).map((d, n) => (
                    <path
                      className="bouquet-petal bouquet-petal-outer"
                      d={d}
                      key={n}
                      fill={`url(#${id}-${index % 3 === 0 ? 'ivory' : 'mint'})`}
                      stroke="#e4ffe9"
                      strokeOpacity="0.28"
                      strokeWidth="0.7"
                    />
                  ))}
                  <g className="bouquet-center">
                    <ellipse cy="3" rx="28" ry="10" fill={`url(#${id}-gold)`} />
                    <path
                      d="M-23 0Q0-14 23 0"
                      stroke="#fffbe3"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    {Array.from({ length: 7 }, (_, n) => (
                      <circle
                        key={n}
                        cx={-18 + n * 6}
                        cy={1 - Math.sin((n / 6) * Math.PI) * 4}
                        r="1.1"
                        fill="#fff6c5"
                      />
                    ))}
                  </g>
                  {petals.slice(3).map((d, n) => (
                    <path
                      className="bouquet-petal bouquet-petal-inner"
                      d={d}
                      key={n}
                      fill={`url(#${id}-${index % 3 === 0 ? 'ivory' : 'mint'})`}
                      stroke="#d8ffec"
                      strokeOpacity="0.25"
                      strokeWidth="0.8"
                    />
                  ))}
                  <path d="M-27 15Q0 25 27 15" stroke="#53bdac" strokeOpacity="0.8" />
                </g>
              </g>
            </g>
          ))}
          <g className="bouquet-base" fill={`url(#${id}-leaf)`}>
            <path d="M350 760Q322 628 263 633Q328 615 350 760M365 760Q397 628 468 615Q401 610 365 760M357 762Q338 670 360 605Q375 680 357 762" />
          </g>
          {Array.from({ length: 22 }, (_, n) => (
            <circle
              className="bouquet-mote"
              key={n}
              cx={64 + ((n * 137) % 590)}
              cy={95 + ((n * 83) % 590)}
              r={n % 3 === 0 ? 2 : 1}
              fill={n % 3 ? '#6ac4b9' : '#e6d4a1'}
            />
          ))}
        </svg>
      </div>
      <div className="bouquet-afterword">
        <p>{storyConfig.bouquet.note}</p>
        {!reduced && (
          <button type="button" className="text-link" onClick={replay}>
            {storyConfig.bouquet.replay}
            <span aria-hidden="true">↻</span>
          </button>
        )}
      </div>
    </section>
  )
}
