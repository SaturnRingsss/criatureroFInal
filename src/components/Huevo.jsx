const EGG = 'M0,-52 C26,-52 42,-8 42,22 C42,46 24,58 0,58 C-24,58 -42,46 -42,22 C-42,-8 -26,-52 0,-52 Z'
const LEAF = 'M0,0 C6,-12 20,-14 26,-8 C20,2 8,6 0,0 Z'
const BANDA = 'M-50,18 Q-22,6 0,20 Q24,34 50,16 L50,65 L-50,65 Z'
const OLA = (y) => `M-50,${y} Q-38,${y - 10} -26,${y} T-2,${y} T22,${y} T46,${y}`

const Bosque = () => (
  <>
    <rect x="-50" y="-60" width="100" height="125" fill="#9cc77f" />
    <path d={BANDA} fill="#6fa35a" />
    <g fill="#e1f0c8" stroke="#4f7d3f" strokeWidth="1.6">
      {[[-30, -24, -25], [2, -34, 35], [-22, 6, 10], [8, 26, -30]].map(([x, y, r]) => (
        <path key={x} d={LEAF} transform={`translate(${x},${y}) rotate(${r})`} />
      ))}
    </g>
  </>
)

const Jungla = () => (
  <>
    <rect x="-50" y="-60" width="100" height="125" fill="#3f9d6c" />
    <path d={BANDA} fill="#2d7a56" />
    <g fill="#ff7fa8" stroke="#c94f7c" strokeWidth="1.6">
      {[[16, -8], [9, 1.5], [-2, -2], [-2, -14], [9, -17.5]].map(([x, y]) => <circle key={x + y} cx={x} cy={y} r="8" />)}
    </g>
    <circle cx="6" cy="-8" r="5" fill="#ffd166" stroke="#c98a1a" strokeWidth="1.5" />
    <g fill="#ffe08a">
      {[[-24, 12], [26, 14], [-10, 36], [16, 38], [-26, -30]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="5" ry="4" />)}
    </g>
  </>
)

const Agua = () => (
  <>
    <rect x="-50" y="-60" width="100" height="125" fill="#7ec8f2" />
    <path d={BANDA} fill="#4f9bd6" />
    <g fill="none" stroke="#fff" strokeWidth="3" opacity="0.9">
      <path d={OLA(-14)} /><path d={OLA(8)} /><path d={OLA(34)} />
      <circle cx="-20" cy="-34" r="4" strokeWidth="2" /><circle cx="18" cy="-28" r="3" strokeWidth="2" />
      <circle cx="24" cy="46" r="3.5" strokeWidth="2" />
    </g>
  </>
)

const PATRONES = { bosque: Bosque, jungla: Jungla, agua: Agua }

// Las grietas aparecen a medida que avanza el progreso (0 a 1).
export default function Huevo({ tipo = 'bosque', progreso = 0, size = 120 }) {
  const Patron = PATRONES[tipo]
  return (
    <svg width={size} height={(size * 125) / 100} viewBox="-50 -60 100 125" aria-hidden="true">
      <defs><clipPath id={`hu-${tipo}`}><path d={EGG} /></clipPath></defs>
      <g clipPath={`url(#hu-${tipo})`}><Patron /></g>
      <g fill="none" stroke="#3b2a22" strokeLinecap="round" strokeLinejoin="round">
        <path d={EGG} strokeWidth="3.5" />
        <path d="M-27,-28 Q-21,-40 -11,-46" stroke="#fff" strokeWidth="4" opacity="0.8" />
        {progreso > 0.33 && <path d="M-6,-14 L2,-2 L-4,8 L6,20" strokeWidth="2.5" />}
        {progreso > 0.66 && <path d="M24,0 L14,12 L22,24 M-22,28 L-10,24 L-14,38" strokeWidth="2.5" />}
      </g>
    </svg>
  )
}
