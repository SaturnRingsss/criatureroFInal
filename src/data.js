export const MAX_CRIATURAS = 6 // base; la mejora «Nido grande» suma espacios
export const NIVEL_MAX = 5

// Rareza: c = común, m = raro, r = legendario (dentro de cada huevo).
// El aporte (energía extra por toque) sale de la rareza y del huevo. Los golpes para romper el huevo
// también dependen de la rareza. La probabilidad dentro de cada huevo es proporcional a 1 / aporte.
const MULT_APORTE = { c: 1, m: 2, r: 4 }
const GOLPES_BASE = { c: 6, m: 10, r: 16 }

// [clave, nombre, animal, elemento, rareza]
const DEFINICION = {
  bosque: {
    nombre: 'Huevo de bosque', aporteBase: 1, golpesX: 1, costo: 20,
    criaturas: [
      ['pardin', 'Pardín', 'oso', 'Agua', 'c'],
      ['roqui', 'Roqui', 'tortuga', 'Tierra', 'c'],
      ['brisa', 'Brisa', 'pájaro', 'Viento', 'c'],
      ['hojita', 'Hojita', 'ardilla', 'Planta', 'm'],
      ['chispi', 'Chispi', 'luciérnaga', 'Luz', 'm'],
      ['brasita', 'Brasita', 'salamandra', 'Fuego', 'r'],
    ],
  },
  jungla: {
    nombre: 'Huevo de jungla', aporteBase: 5, golpesX: 1.5, costo: 3000,
    criaturas: [
      ['perezin', 'Perezín', 'perezoso', 'Planta', 'c'],
      ['picoto', 'Picoto', 'tucán', 'Viento', 'c'],
      ['trepi', 'Trepi', 'mono', 'Tierra', 'c'],
      ['saltin', 'Saltín', 'rana flecha', 'Veneno', 'm'],
      ['camu', 'Camu', 'camaleón', 'Luz', 'm'],
      ['manchas', 'Manchas', 'jaguar', 'Fuego', 'r'],
    ],
  },
  agua: {
    nombre: 'Huevo de agua', aporteBase: 25, golpesX: 2, costo: 60000,
    criaturas: [
      ['pufi', 'Pufi', 'pez globo', 'Veneno', 'c'],
      ['pingui', 'Pingüi', 'pingüino', 'Hielo', 'c'],
      ['pinzi', 'Pinzi', 'cangrejo', 'Tierra', 'c'],
      ['gelly', 'Gelly', 'medusa', 'Rayo', 'm'],
      ['corali', 'Corali', 'caballito de mar', 'Planta', 'm'],
      ['bubu', 'Bubu', 'ballena', 'Agua', 'r'],
    ],
  },
}

export const RAREZAS = { c: 'Común', m: 'Raro', r: 'Legendario' }

export const HUEVOS = {}
export const CRIATURAS = {}
for (const [tipo, d] of Object.entries(DEFINICION)) {
  HUEVOS[tipo] = { nombre: d.nombre, costo: d.costo, claves: d.criaturas.map((c) => c[0]) }
  for (const [clave, nombre, animal, elemento, r] of d.criaturas) {
    CRIATURAS[clave] = {
      nombre, animal, elemento, huevo: tipo, rareza: r,
      aporte: d.aporteBase * MULT_APORTE[r],
      golpes: Math.round(GOLPES_BASE[r] * d.golpesX),
    }
  }
}
export const TIPOS_HUEVO = Object.keys(HUEVOS)

const pesoTotal = (tipo) => HUEVOS[tipo].claves.reduce((s, k) => s + 1 / CRIATURAS[k].aporte, 0)
export const probabilidad = (clave) => (100 / CRIATURAS[clave].aporte) / pesoTotal(CRIATURAS[clave].huevo)

export function sortear(tipo) {
  let r = Math.random() * pesoTotal(tipo)
  for (const clave of HUEVOS[tipo].claves) {
    r -= 1 / CRIATURAS[clave].aporte
    if (r <= 0) return clave
  }
  return HUEVOS[tipo].claves[0]
}

// ---------------------------------------------------------------------------
// ÁRBOL DE MEJORAS. Cada mejora tiene niveles; el costo del nivel L+1 es base × crece^L.
// `req` indica qué nivel de otra mejora hace falta para desbloquearla.
// ---------------------------------------------------------------------------
export const RAMAS = {
  toque: 'Toque',
  nido: 'Nido',
  vida: 'Vida propia',
}

export const MEJORAS = {
  fuerza: {
    rama: 'toque', nombre: 'Toque firme', max: 5, base: 600, crece: 3, req: null,
    texto: (L) => `+${20 * L}% de energía por toque`,
  },
  racha: {
    rama: 'toque', nombre: 'Racha de suerte', max: 3, base: 15000, crece: 4, req: { fuerza: 2 },
    texto: (L) => `${5 * L}% de chance de que un toque rinda x5`,
  },
  descuento: {
    rama: 'nido', nombre: 'Nido eficiente', max: 5, base: 1000, crece: 2.6, req: null,
    texto: (L) => `Huevos ${8 * L}% más baratos`,
  },
  golpes: {
    rama: 'nido', nombre: 'Cascarón frágil', max: 4, base: 8000, crece: 3.2, req: { descuento: 1 },
    texto: (L) => `Huevos con ${10 * L}% menos golpes`,
  },
  entrenador: {
    rama: 'nido', nombre: 'Entrenador', max: 5, base: 5000, crece: 2.8, req: { descuento: 2 },
    texto: (L) => `Subir de nivel ${8 * L}% más barato`,
  },
  espacio: {
    rama: 'nido', nombre: 'Nido grande', max: 2, base: 50000, crece: 8, req: { descuento: 3 },
    texto: (L) => `+${L} lugar${L === 1 ? '' : 'es'} en el criaturero`,
  },
  pasiva: {
    rama: 'vida', nombre: 'Latido', max: 5, base: 500, crece: 3, req: null,
    texto: (L) => `Cada criatura junta sola ${fmtPct(0.2 * L)} de su aporte por segundo`,
  },
  offline: {
    rama: 'vida', nombre: 'Sueño tranquilo', max: 3, base: 15000, crece: 4, req: { pasiva: 1 },
    texto: (L) => `Sin conexión rinde ${25 + 15 * L}% y se acredita hasta ${1 + L} h`,
  },
  manada: {
    rama: 'vida', nombre: 'Manada unida', max: 3, base: 50000, crece: 4, req: { pasiva: 3 },
    texto: (L) => `+${5 * L}% de producción por cada criatura que tengas`,
  },
}
export const CLAVES_MEJORAS = Object.keys(MEJORAS)
export const TOTAL_NIVELES_MEJORAS = CLAVES_MEJORAS.reduce((s, k) => s + MEJORAS[k].max, 0)

function fmtPct(x) {
  return `${Math.round(x * 100)}%`
}

export const nivelMejora = (m, k) => (m && m[k]) || 0
export const costoMejora = (k, m) => Math.round(MEJORAS[k].base * MEJORAS[k].crece ** nivelMejora(m, k))
export function bloqueo(k, m) {
  const req = MEJORAS[k].req
  if (!req) return null
  const [dep, n] = Object.entries(req)[0]
  return nivelMejora(m, dep) >= n ? null : `Necesita ${MEJORAS[dep].nombre} nivel ${n}`
}

// Efectos de las mejoras
export const multToque = (m) => 1 + 0.2 * nivelMejora(m, 'fuerza')
export const chanceRacha = (m) => 0.05 * nivelMejora(m, 'racha')
export const RACHA_X = 5
export const factorHuevo = (m) => 1 - 0.08 * nivelMejora(m, 'descuento')
export const factorGolpes = (m) => 1 - 0.1 * nivelMejora(m, 'golpes')
export const factorNivel = (m) => 1 - 0.08 * nivelMejora(m, 'entrenador')
export const maxCriaturas = (m) => MAX_CRIATURAS + nivelMejora(m, 'espacio')
export const factorPasivo = (m) => 0.2 * nivelMejora(m, 'pasiva')
export const factorOffline = (m) => 0.25 + 0.15 * nivelMejora(m, 'offline')
export const maxOfflineS = (m) => (1 + nivelMejora(m, 'offline')) * 3600
export const factorManada = (m, n) => 1 + 0.05 * nivelMejora(m, 'manada') * n

// ---------------------------------------------------------------------------
// ECONOMÍA
// ---------------------------------------------------------------------------
// Aporte de una criatura: el de su especie por su nivel, más el bonus de sus genes (si nació de una cruza).
export const aporteDe = (c) => CRIATURAS[c.especie].aporte * c.nivel * (1 + (c.genes?.bonus || 0) / 100)
export const suma = (lista) => lista.reduce((s, c) => s + aporteDe(c), 0)

// Energía por toque: base 1 + aporte de las criaturas, por el multiplicador de «Toque firme».
export const poderToque = (lista, m) => Math.max(1, Math.round((1 + suma(lista)) * multToque(m)))

// Producción pasiva por segundo: requiere la mejora «Latido».
export const produccion = (lista, m) => factorPasivo(m) * suma(lista) * factorManada(m, lista.length)

// Cada huevo se encarece un 50% por cada criatura que ya tenés.
export const costoHuevo = (tipo, cantidad, m) => Math.round(HUEVOS[tipo].costo * (1 + 0.5 * cantidad) * factorHuevo(m))
export const golpesNecesarios = (clave, m) => Math.max(1, Math.ceil(CRIATURAS[clave].golpes * factorGolpes(m)))
export const costoNivel = (c, m) => Math.round(40 * CRIATURAS[c.especie].aporte * c.nivel * c.nivel * factorNivel(m))
export const reembolso = (clave, nivel) => 5 * CRIATURAS[clave].aporte * nivel

// ---------------------------------------------------------------------------
// ESTADÍSTICAS (dashboard)
// ---------------------------------------------------------------------------
export const STATS_VACIAS = { porToques: 0, porPasiva: 0, huevos: 0, liberadas: 0, niveles: 0, reinicios: 0 }

// 1500 -> 1,5K, 2500000 -> 2,5M, 3200000000 -> 3,2B
export function fmt(n) {
  n = Math.round(n)
  if (n < 1000) return String(n)
  const [v, s] = n < 1e6 ? [n / 1e3, 'K'] : n < 1e9 ? [n / 1e6, 'M'] : [n / 1e9, 'B']
  return v.toFixed(v < 10 ? 1 : 0).replace(/\.0$/, '').replace('.', ',') + s
}

// 0.5 -> 0,5 | 2 -> 2 | 1500 -> 1,5K
export const fmtRate = (n) => (n < 10 ? n.toFixed(1).replace('.', ',').replace(/,0$/, '') : fmt(Math.round(n)))

// ---------------------------------------------------------------------------
// CRUZA DE CRIATURAS (algoritmo genético simple)
// Cada criatura tiene genes: tono (color, en grados), tam (tamaño, en %) y bonus (% extra de aporte).
// Las criaturas de huevo tienen los genes neutros. La cría hereda el promedio de sus padres
// (recombinación) más una variación al azar (mutación), y puede mutar a otra especie.
// ---------------------------------------------------------------------------
export const NIVEL_CRUZA = 3
export const GENES_BASE = { tono: 0, tam: 100, bonus: 0 }
export const CHANCE_MUTACION = 0.1

export const genesDe = (c) => ({ ...GENES_BASE, ...(c.genes || {}) })
const entre = (min, max) => min + Math.random() * (max - min)
const limitar = (v, min, max) => Math.max(min, Math.min(max, Math.round(v)))

// Cuesta 1,5 veces el huevo más caro de los dos padres (con el mismo descuento y recargo que los huevos).
export const costoCruza = (a, b, cantidad, m) => {
  const huevoA = CRIATURAS[a.especie].huevo
  const huevoB = CRIATURAS[b.especie].huevo
  const caro = HUEVOS[huevoA].costo >= HUEVOS[huevoB].costo ? huevoA : huevoB
  return Math.round(1.5 * costoHuevo(caro, cantidad, m))
}

export function cruzar(a, b) {
  const ga = genesDe(a)
  const gb = genesDe(b)
  // Especie: la de uno de los padres, o una mutación a otra especie del huevo de alguno de ellos.
  const mutada = Math.random() < CHANCE_MUTACION
  const padre = Math.random() < 0.5 ? a : b
  const especie = mutada ? sortear(CRIATURAS[padre.especie].huevo) : padre.especie
  const genes = {
    tono: limitar((ga.tono + gb.tono) / 2 + entre(-40, 40), -180, 180),
    tam: limitar((ga.tam + gb.tam) / 2 + entre(-6, 6), 85, 115),
    bonus: limitar((ga.bonus + gb.bonus) / 2 + entre(-3, 8), 0, 50),
  }
  const gen = Math.min(99, Math.max(a.gen || 1, b.gen || 1) + 1)
  return { especie, genes, gen, mutada: mutada && especie !== a.especie && especie !== b.especie }
}
