import { CLAVES_MEJORAS, MEJORAS, RAMAS, bloqueo, costoMejora, fmt, nivelMejora } from '../data'

// Árbol de mejoras: tres ramas; las mejoras con requisito aparecen sangradas bajo su raíz.
export default function Mejoras({ mejoras, energia, ocupado, onComprar }) {
  return (
    <section className="panel" aria-labelledby="t-mejoras">
      <h2 id="t-mejoras">Árbol de mejoras</h2>
      <p className="ayuda">
        Gastá energía para mejorar tu criaturero. Algunas mejoras se desbloquean al subir otras.
      </p>
      {Object.entries(RAMAS).map(([rama, titulo]) => (
        <div key={rama} className="rama">
          <h3>{titulo}</h3>
          {CLAVES_MEJORAS.filter((k) => MEJORAS[k].rama === rama).map((k) => {
            const m = MEJORAS[k]
            const L = nivelMejora(mejoras, k)
            const maximo = L >= m.max
            const motivo = bloqueo(k, mejoras)
            const costo = costoMejora(k, mejoras)
            const falta = costo - energia
            return (
              <article key={k} className={`nodo ${m.req ? 'hijo' : ''} ${motivo ? 'bloqueado' : ''} ${maximo ? 'maximo' : ''}`}>
                <div className="nodo-cabeza">
                  <strong>{m.nombre}</strong>
                  <span className="pips" aria-label={`Nivel ${L} de ${m.max}`}>
                    {Array.from({ length: m.max }, (_, i) => (
                      <span key={i} className={i < L ? 'pip lleno' : 'pip'} aria-hidden="true" />
                    ))}
                  </span>
                </div>
                <p className="efecto">{L > 0 ? `Ahora: ${m.texto(L)}` : 'Todavía sin comprar'}</p>
                {!maximo && <p className="efecto prox">Siguiente: {m.texto(L + 1)}</p>}
                {motivo ? (
                  <p className="candado"><span aria-hidden="true">🔒</span> {motivo}</p>
                ) : maximo ? (
                  <p className="maxtxt">Nivel máximo</p>
                ) : (
                  <button disabled={ocupado} onClick={() => onComprar(k)} className={falta > 0 ? 'caro' : ''}>
                    Mejorar ({fmt(costo)})
                  </button>
                )}
              </article>
            )
          })}
        </div>
      ))}
    </section>
  )
}
