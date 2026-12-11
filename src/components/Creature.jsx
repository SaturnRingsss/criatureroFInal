import { CRIATURAS } from '../data'

const T = '#3b2a22'

// Dibuja los hijos y su copia espejada (solo se escribe el lado izquierdo).
const Espejo = ({ children }) => (
  <>
    {children}
    <g transform="scale(-1 1)">{children}</g>
  </>
)

const Brillo = ({ d = 'M-28,-8 Q-20,-18 -8,-20', o = 0.8 }) => (
  <path d={d} fill="none" stroke="#fff" strokeWidth="4.5" opacity={o} />
)

const Boca = ({ d }) => <path d={d} fill="none" stroke={T} strokeWidth="1.8" />

// Las mejillas se dibujan antes que los ojos y se superponen levemente con ellos.
const Cara = ({ ex = 17, ey = 6, cx = 25, cy = 10, cr = 7, er = 3.3, mej = '#ff9fae' }) => (
  <g stroke="none">
    {[-1, 1].map((s) => <circle key={`m${s}`} cx={s * cx} cy={cy} r={cr} fill={mej} opacity="0.85" />)}
    {[-1, 1].map((s) => (
      <g key={`o${s}`}>
        <circle cx={s * ex} cy={ey} r={er} fill={T} />
        <circle cx={s * ex + 1} cy={ey - 1.2} r="1.1" fill="#fff" />
      </g>
    ))}
  </g>
)

const Estrella = ({ x, y, s = 0.7 }) => (
  <path
    d="M0,-9 L2.4,-2.4 L9,0 L2.4,2.4 L0,9 L-2.4,2.4 L-9,0 L-2.4,-2.4 Z"
    fill="#fff7b0" strokeWidth="2.2" transform={`translate(${x},${y}) scale(${s})`}
  />
)

const Pto = ({ lista, r, fill }) => (
  <g fill={fill} stroke="none">{lista.map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r={r} />)}</g>
)

/* ---------- Huevo de bosque ---------- */

const Pardin = () => (
  <g stroke="#3f7fae">
    <Espejo>
      <ellipse cx="-22" cy="46" rx="12" ry="8" fill="#9fd0f0" />
      <ellipse cx="-40" cy="26" rx="8" ry="11" fill="#9fd0f0" transform="rotate(25 -40 26)" />
    </Espejo>
    <ellipse cx="0" cy="28" rx="32" ry="24" fill="#9fd0f0" />
    <ellipse cx="0" cy="34" rx="20" ry="14" fill="#e4f4fc" stroke="none" />
    <path d="M-22,14 Q0,28 22,14 L20,23 Q0,37 -20,23 Z" fill="#4aa3d8" stroke="#2a6fa0" />
    <Espejo>
      <circle cx="-30" cy="-26" r="10" fill="#9fd0f0" />
      <circle cx="-30" cy="-26" r="4.5" fill="#cfe8f8" stroke="none" />
    </Espejo>
    <ellipse cx="0" cy="-4" rx="42" ry="32" fill="#9fd0f0" />
    <Brillo d="M-28,-22 Q-20,-32 -8,-34" />
    <ellipse cx="0" cy="6" rx="10" ry="7" fill="#e4f4fc" stroke="none" />
    <ellipse cx="0" cy="3" rx="3.5" ry="2.5" fill={T} stroke="none" />
    <Cara ey={2} cy={6} />
    <Boca d="M-3,9 Q0,12 3,9" />
    <path d="M0,-60 C6,-50 9,-46 0,-38 C-9,-46 -6,-50 0,-60 Z" fill="#d8f0fc" stroke="#2a6fa0" strokeWidth="2.5" />
  </g>
)

const Roqui = () => (
  <g stroke="#7a5232">
    <Espejo><ellipse cx="-34" cy="46" rx="11" ry="6" fill="#e3c79c" /></Espejo>
    <path d="M46,34 L62,42 L46,46 Z" fill="#e3c79c" />
    <path d="M-48,32 C-52,-8 -26,-30 0,-30 C26,-30 52,-8 48,32 Z" fill="#b98a5e" />
    <Brillo d="M-30,-10 Q-22,-22 -8,-24" o={0.6} />
    <circle cx="-26" cy="8" r="6" fill="#d9b98c" strokeWidth="2" />
    <circle cx="26" cy="4" r="6" fill="#d9b98c" strokeWidth="2" />
    <circle cx="2" cy="18" r="5" fill="#d9b98c" strokeWidth="2" />
    <path d="M-16,-26 C-14,-38 -4,-40 0,-32 C6,-40 16,-38 16,-26 Z" fill="#7fc16a" stroke="#4f8a3c" />
    <polygon points="-56,-6 -50,-16 -44,-6 -50,2" fill="#f2c14e" />
    <ellipse cx="0" cy="32" rx="26" ry="18" fill="#e3c79c" />
    <Cara ex={12} ey={30} cx={19} cy={33} cr={6} />
    <Boca d="M-3,36 Q0,39 3,36" />
  </g>
)

const Brisa = () => (
  <g stroke="#3f9c90">
    <Espejo>
      <path d="M-12,44 V52 M-17,52 H-7" fill="none" stroke="#f0a830" />
      <ellipse cx="-46" cy="18" rx="9" ry="14" fill="#8fdccf" transform="rotate(25 -46 18)" />
    </Espejo>
    <ellipse cx="0" cy="14" rx="42" ry="34" fill="#bff0e6" />
    <ellipse cx="0" cy="28" rx="26" ry="16" fill="#effcf9" stroke="none" />
    <Brillo />
    <path d="M0,-20 C-4,-36 10,-42 14,-34 C18,-26 8,-26 8,-32" fill="none" />
    <path d="M-5,13 L5,13 L0,20 Z" fill="#ffcf6b" stroke="#e09a2b" strokeWidth="2" />
    <path d="M-66,-24 C-54,-30 -44,-24 -50,-18 C-54,-14 -60,-18 -56,-22" fill="none" stroke="#7fcfc2" strokeWidth="2.5" />
    <Cara ey={8} cy={12} />
  </g>
)

const Hojita = () => (
  <g stroke="#4f8a3c">
    <path d="M30,30 C54,34 70,12 58,-14 C54,-26 42,-30 36,-24 C46,-16 48,-2 36,8 Z" fill="#8fcf72" />
    <path d="M58,-14 C54,-30 64,-36 70,-30 C72,-22 66,-14 58,-14 Z" fill="#e2f4b8" />
    <Espejo>
      <ellipse cx="-22" cy="46" rx="11" ry="7" fill="#a8d98a" />
      <path d="M-34,-14 L-30,-36 L-14,-24 Z" fill="#a8d98a" />
      <path d="M-30,-18 L-29,-30 L-21,-24 Z" fill="#d4eeb8" stroke="none" />
    </Espejo>
    <ellipse cx="0" cy="14" rx="40" ry="32" fill="#a8d98a" />
    <ellipse cx="0" cy="30" rx="24" ry="14" fill="#f0f8dc" stroke="none" />
    <Brillo />
    <ellipse cx="0" cy="11" rx="3" ry="2" fill="#4f8a3c" stroke="none" />
    <Cara />
    <Boca d="M-3,14 Q0,17 3,14" />
    <path d="M0,-17 C-12,-24 -14,-38 -4,-40 C4,-38 4,-28 0,-17 Z" fill="#5fb04a" stroke="#2f6e28" />
    <path d="M0,-17 C12,-24 16,-36 8,-40 C0,-38 -2,-28 0,-17 Z" fill="#5fb04a" stroke="#2f6e28" />
  </g>
)

const Chispi = () => (
  <g stroke="#c9871a">
    <Espejo>
      <ellipse cx="-22" cy="-24" rx="13" ry="8" fill="#fffbe0" transform="rotate(-30 -22 -24)" />
      <path d="M-8,-18 C-10,-32 -14,-38 -18,-40" fill="none" />
      <Estrella x={-19} y={-48} s={1} />
      <ellipse cx="-22" cy="46" rx="11" ry="7" fill="#ffe066" />
    </Espejo>
    <circle cx="0" cy="34" r="17" fill="#fff7b0" stroke="none" opacity="0.6" />
    <ellipse cx="0" cy="14" rx="42" ry="33" fill="#ffe066" />
    <Brillo />
    <circle cx="0" cy="32" r="10" fill="#fffbd0" stroke="#f7b500" strokeWidth="2.2" />
    <Cara />
    <Boca d="M-3,13 Q0,16 3,13" />
    <Estrella x={-58} y={-2} />
    <Estrella x={58} y={12} />
  </g>
)

const Brasita = () => (
  <g stroke="#c8501f">
    <path d="M34,32 C58,42 74,24 64,4 C60,16 48,26 34,24 Z" fill="#ff9a4d" />
    <path d="M64,4 C56,-4 60,-14 66,-20 C70,-12 76,-6 64,4 Z" fill="#ffd34d" strokeWidth="2.5" />
    <Espejo><ellipse cx="-26" cy="46" rx="11" ry="7" fill="#ff8a4c" /></Espejo>
    <ellipse cx="0" cy="14" rx="44" ry="33" fill="#ff8a4c" />
    <ellipse cx="0" cy="28" rx="26" ry="14" fill="#ffd9a8" stroke="none" />
    <Brillo o={0.7} />
    <Pto lista={[[-24, -4], [24, -4], [0, -12]]} r={4} fill="#e8602c" />
    <path d="M0,-18 C-8,-30 -2,-40 0,-46 C4,-38 10,-30 0,-18 Z" fill="#ffd34d" strokeWidth="2.5" />
    <Cara />
    <Boca d="M-4,14 Q0,18 4,14" />
  </g>
)

/* ---------- Huevo de jungla ---------- */

const Perezin = () => (
  <g stroke="#4f8a3c">
    <Espejo>
      <ellipse cx="-46" cy="30" rx="8" ry="17" fill="#a9cf8a" transform="rotate(10 -46 30)" />
      <ellipse cx="-24" cy="48" rx="11" ry="6" fill="#a9cf8a" />
    </Espejo>
    <ellipse cx="0" cy="14" rx="42" ry="33" fill="#a9cf8a" />
    <ellipse cx="0" cy="8" rx="28" ry="21" fill="#efe9c8" stroke="none" />
    <ellipse cx="-17" cy="6" rx="9" ry="7" fill="#7a9a5a" stroke="none" />
    <ellipse cx="17" cy="6" rx="9" ry="7" fill="#7a9a5a" stroke="none" />
    <Brillo />
    <ellipse cx="0" cy="12" rx="3" ry="2" fill="#4f8a3c" stroke="none" />
    <Cara />
    <Boca d="M-3,15 Q0,18 3,15" />
    <path d="M0,-17 C-16,-26 -8,-46 14,-44 C18,-30 10,-20 0,-17 Z" fill="#4fa03e" stroke="#2f6e28" />
    <path d="M0,-17 C4,-26 8,-34 12,-40" fill="none" stroke="#2f6e28" strokeWidth="1.5" />
    <Estrella x={-58} y={-26} />
    <Estrella x={58} y={-8} s={0.55} />
  </g>
)

const Picoto = () => (
  <g stroke="#3f8fb8">
    <Espejo>
      <ellipse cx="-46" cy="18" rx="9" ry="14" fill="#8ccbe8" transform="rotate(25 -46 18)" />
      <path d="M-12,44 V52 M-17,52 H-7" fill="none" stroke="#f0a830" />
    </Espejo>
    <ellipse cx="0" cy="14" rx="40" ry="34" fill="#a9dcf5" />
    <ellipse cx="0" cy="28" rx="25" ry="16" fill="#fff" stroke="none" />
    <g fill="#7fc0e8">
      <path d="M0,-18 C-6,-34 4,-42 6,-42 C8,-34 6,-26 0,-18 Z" transform="rotate(-28 0 -18)" />
      <path d="M0,-18 C-6,-34 4,-42 6,-42 C8,-34 6,-26 0,-18 Z" />
      <path d="M0,-18 C-6,-34 4,-42 6,-42 C8,-34 6,-26 0,-18 Z" transform="rotate(28 0 -18)" />
    </g>
    <Brillo />
    <Cara />
    <path d="M-13,8 C-13,0 13,0 13,8 C13,22 5,34 0,36 C-5,34 -13,22 -13,8 Z" fill="#ffc247" stroke="#c96a12" />
    <path d="M-12,14 Q0,20 12,14" fill="none" stroke="#ff7a3a" strokeWidth="2.5" />
    <path d="M60,-26 C50,-32 40,-26 46,-20 C50,-16 56,-20 52,-24" fill="none" stroke="#7fcfc2" strokeWidth="2.5" />
    <Estrella x={-58} y={-22} />
    <Estrella x={-56} y={30} s={0.5} />
  </g>
)

const Trepi = () => (
  <g stroke="#7a5232">
    <path d="M34,34 C60,40 72,14 56,2" fill="none" strokeWidth="11" />
    <path d="M34,34 C60,40 72,14 56,2" fill="none" stroke="#b98a5e" strokeWidth="5" />
    <Espejo>
      <circle cx="-38" cy="-4" r="11" fill="#b98a5e" />
      <circle cx="-38" cy="-4" r="5" fill="#ecd3ae" stroke="none" />
      <ellipse cx="-24" cy="46" rx="11" ry="6" fill="#b98a5e" />
    </Espejo>
    <ellipse cx="0" cy="14" rx="40" ry="32" fill="#b98a5e" />
    <ellipse cx="0" cy="12" rx="27" ry="19" fill="#ecd3ae" stroke="none" />
    <Brillo o={0.6} />
    <polygon points="0,-34 6,-24 0,-16 -6,-24" fill="#f2c14e" strokeWidth="2.5" />
    <Cara />
    <Boca d="M-3,15 Q0,18 3,15" />
    <Estrella x={-58} y={-24} />
    <Estrella x={-56} y={22} s={0.5} />
  </g>
)

const Saltin = () => (
  <g stroke="#7a4bb5">
    <circle cx="-21" cy="-14" r="11" fill="#b48be0" />
    <circle cx="21" cy="-14" r="11" fill="#b48be0" />
    <Espejo><ellipse cx="-26" cy="44" rx="11" ry="5" fill="#b48be0" /></Espejo>
    <ellipse cx="0" cy="16" rx="44" ry="31" fill="#b48be0" />
    <ellipse cx="0" cy="30" rx="26" ry="14" fill="#e6d3f7" stroke="none" />
    <g fill="#7de08a" stroke="none">
      <circle cx="-32" cy="14" r="4" /><circle cx="34" cy="18" r="4.5" /><circle cx="-26" cy="30" r="3" /><circle cx="0" cy="-2" r="3" />
    </g>
    <Cara ex={21} ey={-14} cx={27} cy={-3} er={4.5} />
    <Boca d="M-14,8 Q0,20 14,8" />
    <path d="M54,-6 C57,0 59,3 54,7 C49,3 51,0 54,-6 Z" fill="#7de08a" stroke="#3f9a52" strokeWidth="2" />
    <Estrella x={-56} y={-26} />
    <Estrella x={-58} y={24} s={0.5} />
  </g>
)

const Camu = () => (
  <g stroke="#b8862a">
    <circle cx="0" cy="14" r="54" fill="#fff7b0" stroke="none" opacity="0.4" />
    <path d="M36,32 C60,38 68,14 54,10 C46,8 42,18 50,20" fill="none" strokeWidth="10" />
    <path d="M36,32 C60,38 68,14 54,10 C46,8 42,18 50,20" fill="none" stroke="#f7e08c" strokeWidth="4.5" />
    <Espejo><ellipse cx="-24" cy="46" rx="11" ry="6" fill="#f7e08c" /></Espejo>
    <ellipse cx="0" cy="14" rx="42" ry="33" fill="#f7e08c" />
    <ellipse cx="0" cy="30" rx="26" ry="14" fill="#fff6d6" stroke="none" />
    <Pto lista={[[-30, 0], [30, 0], [0, -14]]} r={5} fill="#c9a7f2" />
    <Pto lista={[[-16, -12], [16, -12]]} r={4} fill="#ffb3d1" />
    <g fill="#ffb3d1">
      <path d="M-12,-17 L-8,-30 L-2,-18 Z" /><path d="M-3,-18 L0,-34 L3,-18 Z" /><path d="M2,-18 L8,-30 L12,-17 Z" />
    </g>
    <Brillo />
    <Cara />
    <Boca d="M-3,13 Q0,16 3,13" />
    <Estrella x={-60} y={-20} />
    <Estrella x={-58} y={34} s={0.5} />
  </g>
)

const Manchas = () => (
  <g stroke="#a8541a">
    <path d="M36,34 C62,40 74,16 62,2" fill="none" strokeWidth="11" />
    <path d="M36,34 C62,40 74,16 62,2" fill="none" stroke="#ffb347" strokeWidth="5" />
    <path d="M62,2 C54,-6 58,-14 64,-20 C68,-12 74,-6 62,2 Z" fill="#ff6a3d" strokeWidth="2.5" />
    <Espejo>
      <circle cx="-30" cy="-14" r="10" fill="#ffb347" />
      <circle cx="-30" cy="-14" r="4.5" fill="#ffd9a8" stroke="none" />
      <ellipse cx="-24" cy="46" rx="11" ry="6" fill="#ffb347" />
    </Espejo>
    <ellipse cx="0" cy="14" rx="44" ry="33" fill="#ffb347" />
    <ellipse cx="0" cy="30" rx="26" ry="14" fill="#fff0d6" stroke="none" />
    <g fill="#8a3f1a" stroke="none">
      <circle cx="-30" cy="0" r="3.5" /><circle cx="30" cy="2" r="3.5" /><circle cx="-36" cy="16" r="3" />
      <circle cx="36" cy="18" r="3" /><circle cx="-12" cy="-10" r="3" /><circle cx="14" cy="-12" r="3" />
    </g>
    <Brillo o={0.7} />
    <ellipse cx="0" cy="13" rx="11" ry="7" fill="#fff0d6" stroke="none" />
    <path d="M-3,9 L3,9 L0,13 Z" fill="#8a3f1a" stroke="none" />
    <Cara />
    <Boca d="M-3,17 Q0,20 3,17" />
    <Estrella x={-58} y={-24} />
    <Estrella x={-56} y={26} s={0.5} />
  </g>
)

/* ---------- Huevo de agua ---------- */

const Pufi = () => (
  <g stroke="#6a3fb0">
    <path d="M38,16 C52,6 62,8 60,18 C62,30 52,30 38,24 Z" fill="#a878e0" />
    <Espejo>
      <g fill="#8a5ad0">
        <polygon points="-6,-20 -2,-36 4,-21" />
        <polygon points="-22,-14 -30,-30 -34,-10" />
        <polygon points="-38,6 -56,0 -40,20" />
      </g>
    </Espejo>
    <polygon points="-4,-22 0,-38 4,-22" fill="#8a5ad0" />
    <ellipse cx="0" cy="14" rx="42" ry="36" fill="#c9a0f0" />
    <ellipse cx="0" cy="32" rx="26" ry="14" fill="#f1e3fb" stroke="none" />
    <g fill="#7de08a" stroke="none">
      <circle cx="-28" cy="2" r="3.5" /><circle cx="30" cy="6" r="3.5" /><circle cx="-12" cy="-12" r="3" /><circle cx="14" cy="-10" r="3" />
    </g>
    <Brillo d="M-28,-6 Q-20,-16 -8,-18" />
    <Cara />
    <ellipse cx="0" cy="19" rx="4.5" ry="3.8" fill="#f2777d" stroke="#c9444b" strokeWidth="2" />
    <path d="M54,-14 C57,-8 59,-5 54,-1 C49,-5 51,-8 54,-14 Z" fill="#7de08a" stroke="#3f9a52" strokeWidth="2" />
    <Estrella x={-58} y={-24} />
    <Estrella x={-56} y={36} s={0.5} />
  </g>
)

const Pingui = () => (
  <g stroke="#3f5fa8">
    <Espejo>
      <ellipse cx="-46" cy="22" rx="8" ry="15" fill="#6f8fd0" transform="rotate(20 -46 22)" />
      <ellipse cx="-14" cy="48" rx="10" ry="5" fill="#ffb347" stroke="#c96a12" strokeWidth="2.5" />
    </Espejo>
    <ellipse cx="0" cy="14" rx="40" ry="34" fill="#6f8fd0" />
    <ellipse cx="0" cy="18" rx="29" ry="25" fill="#f4fbff" stroke="none" />
    <path d="M-26,24 Q0,36 26,24 L24,32 Q0,44 -24,32 Z" fill="#8fd3f0" stroke="#5b9ec4" />
    <Brillo />
    <Cara />
    <path d="M-5,11 L5,11 L0,18 Z" fill="#ffb347" stroke="#c96a12" strokeWidth="2" />
    <polygon points="0,-42 6,-31 0,-22 -6,-31" fill="#d8f0fc" stroke="#5b9ec4" />
    <Estrella x={-58} y={-22} />
    <Estrella x={58} y={-6} s={0.5} />
  </g>
)

const Pinzi = () => (
  <g stroke="#7a5232">
    <Espejo>
      <path d="M-30,42 L-40,52 M-18,45 L-22,56" fill="none" strokeWidth="4" />
      <g transform="translate(-48,2) rotate(-120)"><path d="M0,0 L9,-9 A12.7,12.7 0 1 0 9,9 Z" fill="#c98f5a" /></g>
    </Espejo>
    <circle cx="-14" cy="-10" r="9" fill="#c98f5a" />
    <circle cx="14" cy="-10" r="9" fill="#c98f5a" />
    <ellipse cx="0" cy="18" rx="44" ry="28" fill="#c98f5a" />
    <ellipse cx="0" cy="32" rx="26" ry="12" fill="#e3c79c" stroke="none" />
    <g fill="#e3c79c" strokeWidth="2">
      <circle cx="-30" cy="22" r="4" /><circle cx="30" cy="24" r="4" /><circle cx="0" cy="40" r="3.5" />
    </g>
    <Cara ex={14} ey={-10} cx={21} cy={-2} er={4} />
    <Boca d="M-6,10 Q0,14 6,10" />
    <Estrella x={-60} y={-28} />
    <Estrella x={60} y={-30} s={0.5} />
  </g>
)

const TENTACULOS = ['M-24,24 C-30,34 -18,42 -24,52', 'M-8,26 C-14,36 -2,44 -8,54', 'M8,26 C2,36 14,44 8,54', 'M24,24 C18,34 30,42 24,52']

const Gelly = () => (
  <g stroke="#c9871a">
    <g fill="none" strokeWidth="9" strokeLinecap="round">{TENTACULOS.map((d) => <path key={d} d={d} />)}</g>
    <g fill="none" stroke="#ffe880" strokeWidth="4.5" strokeLinecap="round">{TENTACULOS.map((d) => <path key={d} d={d} />)}</g>
    <path d="M-40,22 C-44,-14 -22,-34 0,-34 C22,-34 44,-14 40,22 Q20,28 0,22 Q-20,28 -40,22 Z" fill="#ffe066" />
    <ellipse cx="0" cy="-12" rx="26" ry="14" fill="#fff7b0" stroke="none" opacity="0.7" />
    <Brillo />
    <polygon points="2,-54 -8,-40 -2,-40 -5,-30 8,-46 1,-46" fill="#f7931e" strokeWidth="2.2" />
    <Cara />
    <Boca d="M-3,14 Q0,17 3,14" />
    <Estrella x={-58} y={-22} />
    <Estrella x={58} y={-6} s={0.5} />
  </g>
)

const Corali = () => (
  <g stroke="#4f8a3c">
    <Espejo><path d="M-36,6 C-56,2 -60,22 -46,30 C-48,20 -42,14 -36,6 Z" fill="#7fc16a" /></Espejo>
    <path d="M30,36 C52,46 62,28 50,22 C44,20 40,28 46,30" fill="none" strokeWidth="10" />
    <path d="M30,36 C52,46 62,28 50,22 C44,20 40,28 46,30" fill="none" stroke="#a8d98a" strokeWidth="4.5" />
    <ellipse cx="0" cy="14" rx="38" ry="34" fill="#a8d98a" />
    <path d="M-26,28 Q0,36 26,28 M-22,38 Q0,45 22,38" fill="none" stroke="#d4eeb8" strokeWidth="3" />
    <g fill="#4fa03e" stroke="#2f6e28">
      <path d="M0,-19 C-6,-35 4,-43 6,-43 C8,-35 6,-27 0,-19 Z" transform="rotate(-28 0 -19)" />
      <path d="M0,-19 C-6,-35 4,-43 6,-43 C8,-35 6,-27 0,-19 Z" />
      <path d="M0,-19 C-6,-35 4,-43 6,-43 C8,-35 6,-27 0,-19 Z" transform="rotate(28 0 -19)" />
    </g>
    <Brillo d="M-26,-8 Q-18,-18 -6,-20" />
    <Cara />
    <ellipse cx="0" cy="15" rx="10" ry="7" fill="#e2f4b8" />
    <circle cx="-3" cy="14" r="1" fill="#4f8a3c" stroke="none" />
    <circle cx="3" cy="14" r="1" fill="#4f8a3c" stroke="none" />
    <Estrella x={-58} y={-22} />
    <Estrella x={-56} y={30} s={0.5} />
  </g>
)

const Bubu = () => (
  <g stroke="#2a4f9a">
    <path d="M34,30 C50,36 64,30 66,12 C58,16 52,14 48,8 C46,20 42,26 34,26 Z" fill="#6aa8f0" />
    <ellipse cx="-46" cy="30" rx="9" ry="14" fill="#6aa8f0" transform="rotate(30 -46 30)" />
    <ellipse cx="0" cy="16" rx="46" ry="32" fill="#6aa8f0" />
    <ellipse cx="0" cy="32" rx="30" ry="14" fill="#dff0ff" stroke="none" />
    <path d="M-14,28 L-14,36 M0,30 L0,38 M14,28 L14,36" fill="none" strokeWidth="1.5" opacity="0.6" />
    <Brillo d="M-28,-6 Q-20,-16 -8,-18" />
    <path d="M0,-17 C-2,-30 -12,-34 -16,-28 M0,-17 C2,-30 12,-34 16,-28" fill="none" stroke="#7ec8f2" strokeWidth="3" />
    <path d="M0,-36 C3,-32 4,-30 0,-26 C-4,-30 -3,-32 0,-36 Z" fill="#bfe6ff" strokeWidth="2" />
    <Cara />
    <Boca d="M-8,17 Q0,25 8,17" />
    <Estrella x={-60} y={-22} />
    <Estrella x={-58} y={34} s={0.5} />
  </g>
)

const ARTE = {
  pardin: Pardin, roqui: Roqui, brisa: Brisa, hojita: Hojita, chispi: Chispi, brasita: Brasita,
  perezin: Perezin, picoto: Picoto, trepi: Trepi, saltin: Saltin, camu: Camu, manchas: Manchas,
  pufi: Pufi, pingui: Pingui, pinzi: Pinzi, gelly: Gelly, corali: Corali, bubu: Bubu,
}

// Las criaturas del huevo de agua (el más especial) tienen un aura difuminada del color de su elemento.
const AURAS = {
  pufi: ['#c9a0f0', 10], pingui: ['#8fd3f0', 10], pinzi: ['#e3a96a', 10],
  gelly: ['#ffe066', 6], corali: ['#8fd36a', 10], bubu: ['#5a9cf0', 10],
}

// `silueta`: criatura todavía no descubierta, se muestra solo su contorno oscuro.
// `genes`: variaciones de una criatura nacida de una cruza (tono de color y tamaño).
export default function Creature({ clave, size = 96, silueta = false, genes = null }) {
  const Arte = ARTE[clave]
  const e = CRIATURAS[clave]
  if (!Arte || !e) return null
  const aura = silueta ? null : AURAS[clave]
  return (
    <svg
      width={size} height={(size * 150) / 156} viewBox="-78 -72 156 150" role="img"
      className={silueta ? 'silueta' : undefined}
      style={!silueta && genes ? { filter: `hue-rotate(${genes.tono || 0}deg)`, transform: `scale(${(genes.tam || 100) / 100})` } : undefined}
      aria-label={silueta ? 'Criatura sin descubrir' : `${e.nombre}, ${e.animal} de ${e.elemento.toLowerCase()}`}
    >
      {aura && (
        <>
          <defs>
            <radialGradient id={`aura-${clave}`}>
              <stop offset="0%" stopColor={aura[0]} stopOpacity="0.9" />
              <stop offset="55%" stopColor={aura[0]} stopOpacity="0.5" />
              <stop offset="100%" stopColor={aura[0]} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="0" cy={aura[1]} r="68" fill={`url(#aura-${clave})`} />
        </>
      )}
      <g strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"><Arte /></g>
    </svg>
  )
}
