import type { Scene } from '../content/story'
interface Props {
  scene: Scene
  index: number
  stage?: 'hero' | 'story'
}
const drawings: Record<string, string[]> = {
  editorial: [
    'M58 58a42 42 0 1 0 84 0a42 42 0 1 0-84 0M68 58a32 32 0 1 0 64 0a32 32 0 1 0-64 0',
    'M116 43c26-12 40 12 66 0s40 12 66 0M119 58c26-12 40 12 66 0s40 12 66 0M116 73c26-12 40 12 66 0s40 12 66 0',
    'M86 55l14 12 16-25',
  ],
  keepsakes: [
    'M116 169Q99 105 127 39M111 131Q69 128 73 104Q104 98 111 131M112 102Q145 109 153 85Q128 74 112 102M119 72Q88 76 88 52Q111 48 119 72',
    'M127 39C94 35 111 3 128 20C134-7 160 12 142 29C169 26 162 53 141 45C149 69 121 70 124 49C102 64 91 39 114 35',
    'M94 157Q120 151 143 163M126 34l7 5',
  ],
  quotation: [
    'M30 75Q9 33 40 28Q65 28 48 58Q35 82 65 88M87 75Q66 33 97 28Q122 28 105 58Q92 82 122 88',
    'M38 119Q109 107 175 119T258 114M70 132Q138 125 202 132',
  ],
  realization: [
    'M20 106Q81 67 161 85T273 72M30 119Q121 83 241 104',
    'M202 54C181 32 164 52 180 70L202 91L225 67C242 45 216 29 202 54',
    'M254 29l3-12M269 36l11-8M261 51l15 2',
  ],
  horizon: [
    'M48 78h90l-9 66H58ZM139 87C184 79 181 125 133 126M39 151Q100 164 153 151',
    'M74 62C52 42 94 33 76 13M103 62C81 42 123 33 105 13',
    'M197 144V31h75v113M235 31v113M197 86h75M187 145h95M211 64l11-13M245 110l14-18',
  ],
  letter: [
    'M130 30v95a23 23 0 0 1-46 0V43a16 16 0 0 1 32 0v77a9 9 0 0 1-18 0V56',
    'M165 111l31-9M165 125l54-8M165 139l40-5',
  ],
  quiet: [
    'M153 31C100 12 73 90 125 117C145 128 167 122 180 110C131 118 113 59 153 31Z',
    'M208 48v18M199 57h18M67 43v10M62 48h10M204 123v10M199 128h10',
  ],
  confession: [
    'M146 91C104 21 60 59 91 100L147 151L202 98C229 57 184 22 146 91Z',
    'M146 94Q117 79 92 43Q66 20 65 48Q63 81 146 94Q182 58 219 49Q246 48 228 70Q203 97 146 94M143 96Q125 131 117 158M149 96Q171 122 181 151',
  ],
  closing: [
    'M65 163Q126 105 211 36M97 132Q59 109 74 84Q109 90 97 132M126 106Q107 69 129 54Q155 76 126 106M156 79Q156 40 182 40Q196 68 156 79M120 113Q147 145 168 123Q160 99 120 113M152 86Q189 115 207 89Q188 69 152 86M187 57Q223 74 237 49Q216 34 187 57',
    'M55 174Q145 160 236 173',
  ],
}
const marginSketches: Record<string, string> = {
  editorial: 'M10 30L85 10L61 75L47 47ZM47 47L85 10M47 47L37 64L38 44',
  keepsakes: 'M15 24Q24 5 39 24Q55 5 63 24Q70 40 39 59Q8 40 15 24M39 59Q27 75 9 67',
  quotation: 'M12 27Q26 13 40 27T68 27M12 39Q26 25 40 39T68 39M12 51Q26 37 40 51T68 51',
  realization: 'M10 51Q26 3 55 27Q73 50 33 52Q7 54 24 34Q43 12 75 18M57 9L77 18L61 30',
  horizon: 'M15 57Q35 31 57 57M8 66H73M24 31L20 23M48 28V16M66 36L73 27',
  letter:
    'M14 15H66V65H14ZM14 15L40 39L66 15M14 65L33 39M66 65L47 39M32 47Q40 34 48 47Q55 56 40 65Q25 56 32 47',
  quiet: 'M10 35Q39 13 69 35Q39 57 10 35M16 35H64M40 20V50',
  confession: 'M40 39Q9 2 10 27Q10 52 40 39Q71 2 70 27Q70 52 40 39M40 39L24 76L40 63L53 76Z',
  closing:
    'M10 58Q42 53 68 19M30 50Q13 22 10 37Q9 53 30 50M42 40Q40 12 51 20Q61 29 42 40M51 32Q73 43 72 30Q70 20 51 32',
}

export function SectionDecor({ scene, stage = 'story' }: Props) {
  const motif = scene.type === 'narrative' ? scene.layout : scene.type
  const loops: Record<string, string> = {
    editorial: 'rock',
    keepsakes: 'sway',
    quotation: 'orbit',
    realization: 'pulse',
    horizon: 'hover',
    letter: 'flutter',
    quiet: 'orbit',
    confession: 'pulse',
    closing: 'sway',
  }
  return (
    <div
      className={`letter-art letter-art-${stage} letter-art-${scene.type} decor-${motif}`}
      aria-hidden="true"
    >
      {stage === 'hero' ? (
        <div className="envelope" data-motion="decor">
          <div className="envelope-sheet" data-ambient>
            <span>To you,</span>
            <i />
            <i />
            <i />
            <small>with care</small>
          </div>
          <div className="envelope-front" />
          <span className="envelope-seal">r.</span>
          <span className="envelope-thread" />
        </div>
      ) : (
        <>
          <div className="decor-drawing">
            <div className="decor-entrance" data-motion="sketch" data-sketch={motif}>
              <div className="decor-scroll" data-decor-scroll={motif}>
                <div className="decor-drift" data-ambient={loops[motif] ?? 'hover'}>
                  <svg
                    data-motion="ink"
                    data-art={motif}
                    viewBox="0 0 300 190"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {(drawings[motif] ?? drawings.editorial).map((path, index) => (
                      <path pathLength="1" d={path} key={index} />
                    ))}
                  </svg>
                </div>
              </div>
            </div>
          </div>
          <div className="decor-mini">
            <div className="decor-entrance" data-motion="sketch" data-sketch="flight">
              <div className="decor-scroll" data-decor-scroll="mini">
                <div
                  className="decor-drift"
                  data-ambient={motif === 'editorial' ? 'flight' : 'flutter'}
                >
                  <svg
                    data-motion="ink"
                    viewBox="0 0 90 90"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path pathLength="1" d={marginSketches[motif] ?? marginSketches.editorial} />
                  </svg>
                </div>
              </div>
            </div>
          </div>
          <span className="decor-detail decor-detail-a" data-motion="sketch" data-sketch="letter" />
          <span className="decor-detail decor-detail-b" data-motion="sketch" data-sketch="quiet" />
        </>
      )}
    </div>
  )
}
