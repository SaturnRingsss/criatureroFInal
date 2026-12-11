import {
  CRIATURAS, HUEVOS, NIVEL_MAX, RAREZAS, TIPOS_HUEVO, TOTAL_NIVELES_MEJORAS,
  aporteDe, fmt, fmtRate, maxCriaturas, poderToque, produccion, suma,
} from '../data'
import Creature from './Creature'

const pct = (a, b) => (b > 0 ? Math.round((100 * a) / b) : 0)

function Barra({ valor, total, etiqueta }) {
  return (
    <div className="barra" role="img" aria-label={`${etiqueta}: ${valor} de ${total}`}>
      <span style={{ width: `${pct(valor, total)}%` }} />
    </div>
  )
}

export default function Dashboard({ energia, clicks, criaturas, mejoras, descubiertas, stats, ocupado, onReiniciar }) {
  const total = stats.porToques + stats.porPasiva
  const porSeg = produccion(criaturas, mejoras)
  const niveles = Object.values(mejoras).reduce((a, b) => a + b, 0)
  const sumaTotal = suma(criaturas)
  const tiles = [
    ['Energía actual', fmt(energia)],
    ['Energía total ganada', fmt(total)],
    ['Toques', fmt(clicks)],
    ['Por toque', `+${fmt(poderToque(criaturas, mejoras))}`],
    ['Por segundo', `+${fmtRate(porSeg)}`],
    ['Huevos abiertos', fmt(stats.huevos)],
    ['Niveles subidos', fmt(stats.niveles)],
    ['Criaturas liberadas', fmt(stats.liberadas)],
    ['Cruzas', fmt(stats.cruzas || 0)],
  ]

  return (
    <>
      <section className="panel" aria-labelledby="t-resumen">
        <h2 id="t-resumen">Resumen</h2>
        <ul className="tiles">
          {tiles.map(([t, v]) => (
            <li key={t}><span>{t}</span><strong>{v}</strong></li>
          ))}
        </ul>
      </section>

      <section className="panel" aria-labelledby="t-origen">
        <h2 id="t-origen">De dónde viene tu energía</h2>
        {total === 0 ? (
          <p className="vacio">Todavía no ganaste energía. Tocá el orbe para empezar.</p>
        ) : (
          <>
            <div className="partida" role="img" aria-label={`${pct(stats.porToques, total)}% por toques y ${pct(stats.porPasiva, total)}% producida sola`}>
              <span className="p-toques" style={{ width: `${pct(stats.porToques, total)}%` }} />
              <span className="p-pasiva" style={{ width: `${100 - pct(stats.porToques, total)}%` }} />
            </div>
            <p className="leyenda">
              <span><i className="c-toques" aria-hidden="true" /> Toques: {fmt(stats.porToques)} ({pct(stats.porToques, total)}%)</span>
              <span><i className="c-pasiva" aria-hidden="true" /> Producida sola: {fmt(stats.porPasiva)} ({pct(stats.porPasiva, total)}%)</span>
            </p>
          </>
        )}
      </section>

      <section className="panel" aria-labelledby="t-coleccion">
        <h2 id="t-coleccion">Colección ({descubiertas.length} de {Object.keys(CRIATURAS).length})</h2>
        <Barra valor={descubiertas.length} total={Object.keys(CRIATURAS).length} etiqueta="Colección" />
        {TIPOS_HUEVO.map((tipo) => {
          const claves = HUEVOS[tipo].claves
          const n = claves.filter((k) => descubiertas.includes(k)).length
          return (
            <div key={tipo} className="zona">
              <h3>{HUEVOS[tipo].nombre} <small>{n} de {claves.length}</small></h3>
              <ul className="galeria">
                {claves.map((k) => {
                  const visto = descubiertas.includes(k)
                  return (
                    <li key={k} className={visto ? '' : 'oculta'}>
                      <Creature clave={k} size={64} silueta={!visto} />
                      <span>{visto ? CRIATURAS[k].nombre : '???'}</span>
                      <small className={`rareza r-${CRIATURAS[k].rareza}`}>{RAREZAS[CRIATURAS[k].rareza]}</small>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </section>

      <section className="panel" aria-labelledby="t-criaturero">
        <h2 id="t-criaturero">Tu criaturero ({criaturas.length} de {maxCriaturas(mejoras)})</h2>
        {criaturas.length === 0 ? (
          <p className="vacio">Todavía no tenés criaturas.</p>
        ) : (
          <ul className="aportes">
            {criaturas.map((c) => {
              const aporte = aporteDe(c)
              return (
                <li key={c.id}>
                  <span>{c.nombre}, nivel {c.nivel} de {NIVEL_MAX}</span>
                  <Barra valor={aporte} total={sumaTotal} etiqueta={`Aporte de ${c.nombre}`} />
                  <small>+{fmt(aporte)} por toque, {pct(aporte, sumaTotal)}% del total</small>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section className="panel" aria-labelledby="t-progreso">
        <h2 id="t-progreso">Mejoras</h2>
        <p>{niveles} de {TOTAL_NIVELES_MEJORAS} niveles comprados</p>
        <Barra valor={niveles} total={TOTAL_NIVELES_MEJORAS} etiqueta="Mejoras" />
      </section>

      <section className="panel peligro" aria-labelledby="t-reinicio">
        <h2 id="t-reinicio">Reiniciar partida</h2>
        <p className="ayuda">
          Vuelve a cero tu energía, criaturas, huevo y mejoras. Las criaturas que ya descubriste siguen en tu colección.
          {stats.reinicios > 0 && ` Reiniciaste ${stats.reinicios} ${stats.reinicios === 1 ? 'vez' : 'veces'}.`}
        </p>
        <button className="suave" disabled={ocupado} onClick={onReiniciar}>Reiniciar partida</button>
      </section>
    </>
  )
}
