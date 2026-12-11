import { useCallback, useEffect, useRef, useState } from 'react'
import { GoogleAuthProvider, linkWithPopup, onAuthStateChanged, signOut } from 'firebase/auth'
import {
  collection, doc, getDoc, onSnapshot, orderBy, query,
  serverTimestamp, setDoc, writeBatch,
} from 'firebase/firestore'
import { auth, db } from './firebase'
import {
  CRIATURAS, HUEVOS, MEJORAS, NIVEL_MAX, RACHA_X, RAREZAS, STATS_VACIAS, TIPOS_HUEVO,
  bloqueo, chanceRacha, costoHuevo, costoMejora, costoNivel, factorOffline, fmt, fmtRate,
  factorManada, factorPasivo, golpesNecesarios, maxCriaturas, maxOfflineS, nivelMejora, poderToque, probabilidad,
  produccion, reembolso, sortear,
  NIVEL_CRUZA, aporteDe, costoCruza, cruzar,
} from './data'
import Creature from './components/Creature'
import Huevo from './components/Huevo'
import Mejoras from './components/Mejoras'
import Dashboard from './components/Dashboard'
import Login, { mensajeAuth } from './components/Login'

const TEXTO_ESTADO = {
  guardado: 'Guardado en Firebase',
  pendiente: 'Cambios sin guardar',
  guardando: 'Guardando…',
  error: 'No se pudo guardar. Revisá tu conexión, vamos a reintentar.',
}

const PESTANAS = [['juego', 'Juego'], ['mejoras', 'Mejoras'], ['dashboard', 'Dashboard']]
const APODO_OK = /^[\p{L}\p{N} '_-]*$/u
const CHISPAS = [0, 45, 90, 135, 180, 225, 270, 315]

// Ignora huevos guardados con un formato viejo (versiones anteriores del juego).
const huevoValido = (h) =>
  h && HUEVOS[h.tipo] && CRIATURAS[h.criatura] && Number.isInteger(h.golpes) && Number.isInteger(h.necesarios) ? h : null

const camposUsuario = (d) => ({
  energia: Math.floor(d.energia),
  clicks: d.clicks,
  huevo: d.huevo,
  mejoras: d.mejoras,
  descubiertas: d.descubiertas,
  stats: d.stats,
  updatedAt: serverTimestamp(),
})
// Campos que aceptan las reglas de Firestore en users/{uid}.
const CAMPOS_USUARIO = ['energia', 'clicks', 'huevo', 'mejoras', 'descubiertas', 'stats', 'updatedAt']

const copiar = (d) => JSON.parse(JSON.stringify({ ...d, sucio: undefined }))

function textoGolpes(h) {
  const p = h.golpes / h.necesarios
  if (p === 0) return '¡Tocá el huevo para romperlo!'
  if (p < 0.33) return 'Seguí tocando…'
  if (p < 0.66) return '¡Apareció una grieta!'
  return '¡Casi sale!'
}

export default function App() {
  const [uid, setUid] = useState(null)
  const [usuario, setUsuario] = useState(null) // { anonimo, nombre } de la sesión actual
  const [sinSesion, setSinSesion] = useState(false) // true: mostrar la pantalla de ingreso
  const [cargando, setCargando] = useState(true)
  const [errorInicio, setErrorInicio] = useState('')
  const [pestana, setPestana] = useState('juego')
  const [energia, setEnergia] = useState(0)
  const [clicks, setClicks] = useState(0)
  const [huevo, setHuevo] = useState(null)
  const [mejoras, setMejoras] = useState({})
  const [descubiertas, setDescubiertas] = useState([])
  const [stats, setStats] = useState(STATS_VACIAS)
  const [criaturas, setCriaturas] = useState([])
  const [estado, setEstado] = useState('guardado')
  const [aviso, setAviso] = useState(null)
  const [apodo, setApodo] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [flotantes, setFlotantes] = useState([])
  const [destacadas, setDestacadas] = useState({})
  const [vibrar, setVibrar] = useState(false)
  // Mejora: buscador y filtro por elemento en «Mi criaturero».
  const [busqueda, setBusqueda] = useState('')
  const [filtroElemento, setFiltroElemento] = useState('Todos')
  // Mejora: cruza de criaturas (ids de los dos padres elegidos).
  const [padreA, setPadreA] = useState('')
  const [padreB, setPadreB] = useState('')

  // Fuente de verdad local: evita escribir en Firebase en cada toque. Se guarda cada 3 s.
  const datos = useRef({
    energia: 0, clicks: 0, huevo: null, mejoras: {}, descubiertas: [], stats: { ...STATS_VACIAS }, sucio: false,
  })
  const enCurso = useRef(false) // hay una operación atómica en vuelo: el autoguardado espera
  const timerAviso = useRef(null)
  const idFlotante = useRef(0)
  const produccionRef = useRef(0)
  const ultimoTick = useRef(Date.now())
  const resto = useRef(0)
  const listo = useRef({ perfil: false, lista: false })

  const refrescar = useCallback(() => {
    const d = datos.current
    setEnergia(d.energia)
    setClicks(d.clicks)
    setHuevo(d.huevo)
    setMejoras({ ...d.mejoras })
    setDescubiertas([...d.descubiertas])
    setStats({ ...d.stats })
  }, [])

  const avisar = useCallback((tipo, texto) => {
    clearTimeout(timerAviso.current)
    setAviso({ tipo, texto })
    timerAviso.current = setTimeout(() => setAviso(null), tipo === 'error' ? 6000 : 3500)
  }, [])

  const destacar = useCallback((id, tipo, texto) => {
    setDestacadas((m) => ({ ...m, [id]: { tipo, texto } }))
    setTimeout(() => setDestacadas((m) => { const copia = { ...m }; delete copia[id]; return copia }), 1400)
  }, [])

  const sinEnergia = useCallback((texto) => {
    avisar('error', texto)
    setVibrar(true)
    setTimeout(() => setVibrar(false), 450)
  }, [avisar])

  // 1. Identidad: si hay sesión (Google, mail o invitado) se carga su partida; si no, se muestra el ingreso.
  useEffect(() => {
    return onAuthStateChanged(auth, (user) => {
      if (!user) {
        setSinSesion(true)
        setCargando(false)
        return
      }
      setUsuario({ anonimo: user.isAnonymous, nombre: user.displayName || user.email || 'Invitado' })
      setSinSesion(false)
      setCargando(true)
      setUid(user.uid)
    })
  }, [])

  // Cerrar sesión: guarda lo pendiente y recarga para empezar limpio con otra cuenta.
  const cerrarSesion = async () => {
    if (usuario?.anonimo && !window.confirm('Estás jugando como invitado: si cerrás sesión vas a perder esta partida. ¿Cerrar igual? (Podés guardarla antes con Google.)')) return
    try {
      if (uid && datos.current.sucio) await setDoc(doc(db, 'users', uid), camposUsuario(datos.current), { merge: true })
    } catch (err) {
      console.error('[Criaturero] No se pudo guardar antes de salir:', err)
    }
    await signOut(auth)
    window.location.reload()
  }

  // Invitado → cuenta de Google conservando la partida (mismo uid, mismos datos).
  const vincularGoogle = async () => {
    try {
      const resultado = await linkWithPopup(auth.currentUser, new GoogleAuthProvider())
      const u = resultado.user
      setUsuario({ anonimo: false, nombre: u.displayName || u.email })
      avisar('ok', 'Listo: tu partida quedó guardada en tu cuenta de Google.')
    } catch (err) {
      console.error('[Criaturero] Falló la vinculación:', err)
      avisar('error', mensajeAuth(err))
    }
  }

  // 2. CONSULTAR: perfil (getDoc) y criaturas (onSnapshot en tiempo real).
  useEffect(() => {
    if (!uid) return
    let activo = true
    ;(async () => {
      try {
        const ref = doc(db, 'users', uid)
        const snap = await getDoc(ref)
        if (!activo) return
        if (snap.exists()) {
          const d = snap.data()
          const h = huevoValido(d.huevo)
          datos.current = {
            energia: d.energia ?? 0,
            clicks: d.clicks ?? 0,
            huevo: h,
            mejoras: { ...(d.mejoras || {}) },
            descubiertas: (d.descubiertas || []).filter((k) => CRIATURAS[k]),
            stats: { ...STATS_VACIAS, ...(d.stats || {}) },
            sucio: Boolean(d.huevo) && !h,
          }
          // Si el documento tiene campos de versiones anteriores del juego, se reescribe limpio
          // (sin merge): las reglas rechazan cualquier campo que no sea de esta versión.
          if (Object.keys(d).some((k) => !CAMPOS_USUARIO.includes(k)) || (d.huevo && !h)) {
            await setDoc(ref, camposUsuario(datos.current))
            datos.current.sucio = false
          }
          refrescar()
          // La producción pasiva se acredita desde el último guardado.
          ultimoTick.current = d.updatedAt?.toMillis?.() ?? Date.now()
        } else {
          await setDoc(ref, camposUsuario(datos.current))
          ultimoTick.current = Date.now()
        }
        listo.current.perfil = true
      } catch (err) {
        console.error('[Criaturero] Falló la carga inicial:', err)
        if (activo) setErrorInicio(`No se pudo cargar tu progreso. Revisá las variables de entorno y las reglas de Firestore.${err?.code ? ` (código: ${err.code})` : ''}`)
      } finally {
        if (activo) setCargando(false)
      }
    })()

    const q = query(collection(db, 'users', uid, 'criaturas'), orderBy('creadaEn'))
    const cancelar = onSnapshot(
      q,
      (snap) => {
        // Se descartan criaturas con formato viejo, que no existen en esta versión.
        const lista = snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((c) => CRIATURAS[c.especie])
        setCriaturas(lista)
        listo.current.lista = true
      },
      () => avisar('error', 'No se pudieron leer tus criaturas. Recargá la página.')
    )
    return () => { activo = false; cancelar() }
  }, [uid, avisar, refrescar])

  // La producción por segundo depende de las criaturas y de las mejoras.
  useEffect(() => { produccionRef.current = produccion(criaturas, mejoras) }, [criaturas, mejoras])

  // 3. MODIFICAR: se guarda cada 3 segundos (si hubo cambios) o al salir de la pestaña.
  useEffect(() => {
    if (!uid) return
    const guardar = async () => {
      const d = datos.current
      if (!d.sucio || enCurso.current) return
      d.sucio = false
      setEstado('guardando')
      try {
        await setDoc(doc(db, 'users', uid), camposUsuario(d), { merge: true })
        setEstado(datos.current.sucio ? 'pendiente' : 'guardado')
      } catch (err) {
        console.error('[Criaturero] Falló el guardado automático:', err)
        datos.current.sucio = true
        setEstado('error')
      }
    }
    const id = setInterval(guardar, 3000)
    const alOcultar = () => { if (document.hidden) guardar() }
    document.addEventListener('visibilitychange', alOcultar)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', alOcultar) }
  }, [uid])

  // 4. PRODUCCIÓN PASIVA (mejora «Latido»), también mientras la página estuvo cerrada.
  useEffect(() => {
    if (!uid) return
    const tick = () => {
      if (!listo.current.perfil || !listo.current.lista) return
      const ahora = Date.now()
      let seg = (ahora - ultimoTick.current) / 1000
      ultimoTick.current = ahora
      const porSegundo = produccionRef.current
      if (porSegundo <= 0 || seg <= 0) return
      const d = datos.current
      const ausente = seg > 120
      if (ausente) seg = Math.min(seg, maxOfflineS(d.mejoras)) * factorOffline(d.mejoras)
      resto.current += porSegundo * seg
      const ganado = Math.floor(resto.current)
      if (ganado < 1) return
      resto.current -= ganado
      d.energia += ganado
      d.stats.porPasiva += ganado
      d.sucio = true
      setEnergia(d.energia)
      setStats({ ...d.stats })
      if (ausente) avisar('ok', `Tus criaturas juntaron ${fmt(ganado)} de energía mientras no estabas.`)
    }
    const id = setInterval(tick, 1000)
    const alVolver = () => { if (!document.hidden) tick() }
    document.addEventListener('visibilitychange', alVolver)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', alVolver) }
  }, [uid, avisar])

  const poder = poderToque(criaturas, mejoras)
  const porSegundo = produccion(criaturas, mejoras)
  const lugares = maxCriaturas(mejoras)
  const nacido = huevo && huevo.golpes >= huevo.necesarios
  // Elementos de las criaturas que tenés, sin repetir, para los botones del filtro.
  const elementos = ['Todos', ...new Set(criaturas.map((c) => CRIATURAS[c.especie].elemento))]
  const criaturasFiltradas = criaturas.filter((c) => {
    const e = CRIATURAS[c.especie]
    const coincideElemento = filtroElemento === 'Todos' || e.elemento === filtroElemento
    const texto = busqueda.trim().toLowerCase()
    const coincideTexto = c.nombre.toLowerCase().includes(texto) || e.animal.toLowerCase().includes(texto)
    return coincideElemento && coincideTexto
  })
  const lleno = criaturas.length >= lugares
  const errorApodo = APODO_OK.test(apodo) ? '' : 'Usá solo letras, números y espacios.'

  const tocar = (ev) => {
    const d = datos.current
    const racha = Math.random() < chanceRacha(d.mejoras)
    const ganado = racha ? poder * RACHA_X : poder
    d.energia += ganado
    d.clicks += 1
    d.stats.porToques += ganado
    d.sucio = true
    setEnergia(d.energia)
    setClicks(d.clicks)
    setStats({ ...d.stats })
    setEstado('pendiente')

    // Número flotante en el punto donde se tocó.
    const caja = ev.currentTarget.parentElement.getBoundingClientRect()
    const id = ++idFlotante.current
    setFlotantes((f) => [...f.slice(-9), {
      id, racha, texto: `${racha ? '¡' : ''}+${fmt(ganado)}${racha ? '!' : ''}`,
      x: ev.clientX ? ev.clientX - caja.left : caja.width / 2,
      y: ev.clientY ? ev.clientY - caja.top : caja.height / 2,
    }])
    setTimeout(() => setFlotantes((f) => f.filter((n) => n.id !== id)), 800)
  }

  const golpear = () => {
    const d = datos.current
    if (!d.huevo || d.huevo.golpes >= d.huevo.necesarios) return
    d.huevo = { ...d.huevo, golpes: d.huevo.golpes + 1 }
    d.sucio = true
    setHuevo(d.huevo)
    setEstado('pendiente')
  }

  // Todo lo que cambia varias cosas juntas (energía, criaturas, huevo, mejoras) va en una operación
  // atómica (batch). `aplicar(d)` modifica los datos locales; se corre primero sobre una copia para
  // escribir y, si Firebase confirma, sobre los datos reales.
  async function ejecutar({ aplicar, armar = () => {}, reemplazar = false, ok, fallo }) {
    setOcupado(true)
    enCurso.current = true
    setEstado('guardando')
    const previo = copiar(datos.current)
    aplicar(previo)
    try {
      const batch = writeBatch(db)
      armar(batch)
      const ref = doc(db, 'users', uid)
      if (reemplazar) batch.set(ref, camposUsuario(previo))
      else batch.set(ref, camposUsuario(previo), { merge: true })
      await batch.commit()
      aplicar(datos.current)
      datos.current.sucio = true
      refrescar()
      setEstado('pendiente')
      avisar('ok', ok)
      return true
    } catch (err) {
      console.error('[Criaturero] Falló una operación en Firebase:', err)
      setEstado(datos.current.sucio ? 'pendiente' : 'guardado')
      avisar('error', `${fallo}${err?.code ? ` (código: ${err.code})` : ''}`)
      return false
    } finally {
      enCurso.current = false
      setOcupado(false)
    }
  }

  const comprarHuevo = async (tipo) => {
    const d = datos.current
    if (d.huevo) return avisar('error', 'Ya tenés un huevo. Rompelo y decidí qué hacer con la criatura antes de comprar otro.')
    const costo = costoHuevo(tipo, criaturas.length, d.mejoras)
    const falta = costo - d.energia
    if (falta > 0) return sinEnergia(`Te faltan ${fmt(falta)} de energía. Tocá el orbe para juntar más.`)
    const criatura = sortear(tipo)
    const nuevo = { tipo, criatura, golpes: 0, necesarios: golpesNecesarios(criatura, d.mejoras) }
    await ejecutar({
      aplicar: (x) => { x.energia -= costo; x.huevo = nuevo },
      ok: 'Conseguiste un huevo. ¡Tocalo para romperlo!',
      fallo: 'No se pudo comprar el huevo. Revisá tu conexión y probá de nuevo.',
    })
  }

  // Al decidir (quedarse o dejarla ir) la criatura queda registrada como descubierta.
  const registrar = (x, clave) => {
    if (!x.descubiertas.includes(clave)) x.descubiertas.push(clave)
    x.stats.huevos += 1
  }

  // AGREGAR: la criatura nacida se queda en el criaturero.
  const quedarse = async () => {
    if (lleno) return avisar('error', 'Tu criaturero está lleno. Liberá una criatura de la lista para hacer lugar.')
    if (errorApodo) return avisar('error', errorApodo)
    const clave = huevo.criatura
    const nombre = apodo.trim() || CRIATURAS[clave].nombre
    const ref = doc(collection(db, 'users', uid, 'criaturas'))
    const ok = await ejecutar({
      aplicar: (x) => { x.huevo = null; registrar(x, clave) },
      armar: (b) => b.set(ref, { nombre, especie: clave, nivel: 1, creadaEn: Date.now() }),
      ok: `¡${nombre} se quedó en tu criaturero!`,
      fallo: 'No se pudo guardar la criatura. Probá de nuevo.',
    })
    if (ok) { setApodo(''); destacar(ref.id, 'nueva') }
  }

  const dejarIr = async () => {
    const clave = huevo.criatura
    const r = reembolso(clave, 1)
    const ok = await ejecutar({
      aplicar: (x) => { x.energia += r; x.huevo = null; registrar(x, clave) },
      ok: `Dejaste ir a ${CRIATURAS[clave].nombre} y recuperaste ${fmt(r)} de energía. Quedó en tu colección.`,
      fallo: 'No se pudo completar la acción. Probá de nuevo.',
    })
    if (ok) setApodo('')
  }

  // MODIFICAR
  const subirNivel = async (c) => {
    const costo = costoNivel(c, datos.current.mejoras)
    const falta = costo - datos.current.energia
    if (falta > 0) return sinEnergia(`Te faltan ${fmt(falta)} de energía para subir de nivel a ${c.nombre}.`)
    const ok = await ejecutar({
      aplicar: (x) => { x.energia -= costo; x.stats.niveles += 1 },
      armar: (b) => b.update(doc(db, 'users', uid, 'criaturas', c.id), { nivel: c.nivel + 1 }),
      ok: `¡${c.nombre} subió al nivel ${c.nivel + 1}!`,
      fallo: `No se pudo subir de nivel a ${c.nombre}. Probá de nuevo.`,
    })
    if (ok) destacar(c.id, 'subio', `¡Nivel ${c.nivel + 1}!`)
  }

  // ELIMINAR
  const liberar = async (c) => {
    const r = reembolso(c.especie, c.nivel)
    if (!window.confirm(`¿Liberar a ${c.nombre}? Vas a recibir ${fmt(r)} de energía.`)) return
    await ejecutar({
      aplicar: (x) => { x.energia += r; x.stats.liberadas += 1 },
      armar: (b) => b.delete(doc(db, 'users', uid, 'criaturas', c.id)),
      ok: `${c.nombre} fue liberado.`,
      fallo: `No se pudo liberar a ${c.nombre}. Probá de nuevo.`,
    })
  }

  // CRUZA: dos criaturas de nivel 3 o más tienen una cría con genes mezclados (AGREGAR).
  const aptas = criaturas.filter((c) => c.nivel >= NIVEL_CRUZA)
  const a = aptas.find((c) => c.id === padreA)
  const b = aptas.find((c) => c.id === padreB)
  const costoDeCruza = a && b ? costoCruza(a, b, criaturas.length, mejoras) : 0

  const cruzarCriaturas = async () => {
    if (!a || !b) return avisar('error', 'Elegí dos criaturas distintas de nivel 3 o más.')
    if (a.id === b.id) return avisar('error', 'Elegí dos criaturas distintas.')
    if (lleno) return avisar('error', 'Tu criaturero está lleno. Liberá una criatura para hacer lugar a la cría.')
    const falta = costoDeCruza - datos.current.energia
    if (falta > 0) return sinEnergia(`Te faltan ${fmt(falta)} de energía para la cruza.`)
    const cria = cruzar(a, b)
    const especie = CRIATURAS[cria.especie]
    const nombre = `${especie.nombre} G${cria.gen}`
    const ref = doc(collection(db, 'users', uid, 'criaturas'))
    const ok = await ejecutar({
      aplicar: (x) => {
        x.energia -= costoDeCruza
        if (!x.descubiertas.includes(cria.especie)) x.descubiertas.push(cria.especie)
        x.stats.cruzas = (x.stats.cruzas || 0) + 1
      },
      armar: (bt) => bt.set(ref, {
        nombre, especie: cria.especie, nivel: 1, creadaEn: Date.now(), genes: cria.genes, gen: cria.gen,
      }),
      ok: `${cria.mutada ? '¡Mutación! ' : ''}Nació ${nombre}: +${cria.genes.bonus}% de aporte, tamaño ${cria.genes.tam}%.`,
      fallo: 'No se pudo hacer la cruza. Probá de nuevo.',
    })
    if (ok) destacar(ref.id, 'nueva')
  }

  // Mejoras del árbol
  const comprarMejora = async (k) => {
    const d = datos.current
    const m = MEJORAS[k]
    if (nivelMejora(d.mejoras, k) >= m.max) return
    const motivo = bloqueo(k, d.mejoras)
    if (motivo) return avisar('error', `${motivo} para desbloquear ${m.nombre}.`)
    const costo = costoMejora(k, d.mejoras)
    const falta = costo - d.energia
    if (falta > 0) return sinEnergia(`Te faltan ${fmt(falta)} de energía para ${m.nombre}.`)
    const nivel = nivelMejora(d.mejoras, k) + 1
    await ejecutar({
      aplicar: (x) => { x.energia -= costo; x.mejoras[k] = nivel },
      ok: `${m.nombre} nivel ${nivel}: ${m.texto(nivel)}.`,
      fallo: `No se pudo comprar ${m.nombre}. Probá de nuevo.`,
    })
  }

  // Reiniciar: borra criaturas, energía y mejoras; conserva la colección de descubiertas.
  const reiniciar = async () => {
    if (!window.confirm('¿Reiniciar la partida? Perdés tu energía, criaturas y mejoras. Tu colección de criaturas descubiertas se conserva.')) return
    const lista = criaturas
    const ok = await ejecutar({
      reemplazar: true,
      aplicar: (x) => {
        x.energia = 0; x.clicks = 0; x.huevo = null; x.mejoras = {}
        x.stats = { ...STATS_VACIAS, reinicios: x.stats.reinicios + 1 }
      },
      armar: (b) => lista.forEach((c) => b.delete(doc(db, 'users', uid, 'criaturas', c.id))),
      ok: 'Empezaste de nuevo. Tu colección se conserva.',
      fallo: 'No se pudo reiniciar la partida. Probá de nuevo.',
    })
    if (ok) { resto.current = 0; setApodo(''); setPestana('juego') }
  }

  if (sinSesion) return <Login />
  if (errorInicio) return <main className="centro"><p className="aviso error"><span className="icono" aria-hidden="true">!</span>{errorInicio}</p></main>
  if (cargando) {
    return (
      <main className="centro" aria-busy="true">
        <div className="cargando"><span className="rueda" aria-hidden="true" /><p>Cargando tu criaturero…</p></div>
      </main>
    )
  }

  const nueva = huevo ? CRIATURAS[huevo.criatura] : null
  const esNueva = nueva && !descubiertas.includes(huevo.criatura)

  return (
    <main className="app">
      <header className="cabecera">
        <h1>Criaturero</h1>
        <p className={`estado ${estado}`} aria-live="polite"><span className="punto" aria-hidden="true" />{TEXTO_ESTADO[estado]}</p>
        <div className="cuenta">
          <span className="quien">{usuario?.anonimo ? 'Invitado' : usuario?.nombre}</span>
          {usuario?.anonimo && <button type="button" className="chip" onClick={vincularGoogle}>Guardar con Google</button>}
          <button type="button" className="chip" onClick={cerrarSesion}>Cerrar sesión</button>
        </div>
      </header>

      <section className={`panel energia ${vibrar ? 'vibrar' : ''}`}>
        <p className="numero">{fmt(energia)}</p>
        <p>de energía, {fmt(clicks)} toques</p>
        <p className="pasiva">
          {porSegundo > 0
            ? `Tus criaturas juntan +${fmtRate(porSegundo)} por segundo, aunque no estés.`
            : nivelMejora(mejoras, 'pasiva') === 0
              ? 'Comprá la mejora «Latido» para que tus criaturas junten energía solas.'
              : 'Cuando tengas criaturas, van a juntar energía solas.'}
        </p>
      </section>

      <nav className="pestanas" role="tablist" aria-label="Secciones del juego">
        {PESTANAS.map(([id, nombre]) => (
          <button
            key={id} role="tab" id={`tab-${id}`} aria-selected={pestana === id} aria-controls="panel-pestana"
            className={pestana === id ? 'activa' : ''} onClick={() => setPestana(id)}
          >
            {nombre}
          </button>
        ))}
      </nav>

      <div id="panel-pestana" role="tabpanel" aria-labelledby={`tab-${pestana}`} className="contenido">
        {pestana === 'juego' && (
          <>
            <div className="zona-orbe">
              <button className="orbe" onClick={tocar}>
                Tocar<span>+{fmt(poder)}</span>
              </button>
              {flotantes.map((n) => (
                <span key={n.id} className={`flotante ${n.racha ? 'racha' : ''}`} style={{ left: n.x, top: n.y }} aria-hidden="true">{n.texto}</span>
              ))}
            </div>

            <section className="panel">
              <h2>Huevos</h2>
              {!huevo && (
                <>
                  <p className="ayuda">
                    Cada huevo trae una criatura al azar de su zona. Cuanto más rara es, más golpes hacen falta para romperlo.
                    Los huevos se encarecen con cada criatura que tengas. Las criaturas aparecen como siluetas hasta que te salen por primera vez.
                  </p>
                  {TIPOS_HUEVO.map((tipo) => {
                    const h = HUEVOS[tipo]
                    const vistas = h.claves.filter((k) => descubiertas.includes(k)).length
                    return (
                      <div key={tipo} className="tarjeta-huevo">
                        <Huevo tipo={tipo} size={64} />
                        <div className="info">
                          <strong>{h.nombre}</strong>
                          <span>Descubiertas: {vistas} de {h.claves.length}</span>
                          <details>
                            <summary>Ver probabilidades</summary>
                            <ul className="probas">
                              {h.claves.map((k) => {
                                const visto = descubiertas.includes(k)
                                const c = CRIATURAS[k]
                                return (
                                  <li key={k}>
                                    <Creature clave={k} size={52} silueta={!visto} />
                                    <span>
                                      <span className={`rareza r-${c.rareza}`}>{RAREZAS[c.rareza]}</span>{' '}
                                      {visto ? `${c.nombre}, suma +${fmt(c.aporte)}` : 'Sin descubrir'}
                                    </span>
                                    <span>{probabilidad(k).toFixed(1)}%</span>
                                  </li>
                                )
                              })}
                            </ul>
                          </details>
                        </div>
                        <button onClick={() => comprarHuevo(tipo)} disabled={ocupado}>
                          Comprar ({fmt(costoHuevo(tipo, criaturas.length, mejoras))})
                        </button>
                      </div>
                    )
                  })}
                </>
              )}

              {huevo && !nacido && (
                <div className="huevo-zona">
                  <button className={`huevo ${huevo.golpes % 2 ? 'g1' : 'g2'}`} onClick={golpear} aria-label="Golpear el huevo">
                    <Huevo tipo={huevo.tipo} progreso={huevo.golpes / huevo.necesarios} size={130} />
                  </button>
                  <progress max={huevo.necesarios} value={huevo.golpes} />
                  <p className="progreso">{huevo.golpes} de {huevo.necesarios} golpes. {textoGolpes(huevo)}</p>
                </div>
              )}

              {nacido && (
                <div className="nacimiento">
                  <div className="escena">
                    {CHISPAS.map((a) => <span key={a} className="chispa" style={{ '--a': `${a}deg` }} aria-hidden="true">✦</span>)}
                    <Creature clave={huevo.criatura} size={170} />
                  </div>
                  <h3>¡Nació {nueva.nombre}!</h3>
                  {esNueva && <p className="insignia">¡Nueva en tu colección!</p>}
                  <p>
                    <span className={`rareza r-${nueva.rareza}`}>{RAREZAS[nueva.rareza]}</span>{' '}
                    {nueva.elemento}, {nueva.animal}. Suma +{fmt(nueva.aporte)} por toque. Solo el{' '}
                    {probabilidad(huevo.criatura).toFixed(1)}% de los {HUEVOS[huevo.tipo].nombre.toLowerCase()}s la traen.
                  </p>
                  <label htmlFor="apodo">Ponele un nombre (opcional)</label>
                  <input
                    id="apodo" value={apodo} maxLength={14} autoComplete="off"
                    placeholder={nueva.nombre}
                    aria-invalid={errorApodo ? 'true' : 'false'}
                    aria-describedby={errorApodo ? 'apodo-error' : undefined}
                    onChange={(ev) => setApodo(ev.target.value)}
                  />
                  <span className="contador">{apodo.length} de 14 letras</span>
                  {errorApodo && <p id="apodo-error" className="campo-error" role="alert">{errorApodo}</p>}
                  <div className="botones">
                    <button onClick={quedarse} disabled={ocupado || Boolean(errorApodo)}>Quedármela</button>
                    <button className="suave" onClick={dejarIr} disabled={ocupado}>
                      Dejarla ir (+{fmt(reembolso(huevo.criatura, 1))} de energía)
                    </button>
                  </div>
                  {lleno && (
                    <p className="ayuda">
                      Tu criaturero está lleno ({lugares} de {lugares}). Liberá una criatura de la lista para quedarte con esta.
                    </p>
                  )}
                </div>
              )}
            </section>

            <section className="panel">
              <h2>Mi criaturero ({criaturas.length} de {lugares})</h2>
              {criaturas.length === 0 ? (
                <p className="vacio">Todavía no tenés criaturas. Juntá {fmt(costoHuevo('bosque', 0, mejoras))} de energía y comprá tu primer huevo.</p>
              ) : (
                <>
                <div className="filtros">
                  <label htmlFor="buscar-criatura">Buscar por nombre o animal</label>
                  <input
                    id="buscar-criatura" type="search" value={busqueda} autoComplete="off"
                    placeholder="Ej.: Pardín, oso…"
                    onChange={(evento) => setBusqueda(evento.target.value)}
                  />
                  <div className="chips" role="group" aria-label="Filtrar por elemento">
                    {elementos.map((el) => (
                      <button
                        key={el} type="button" aria-pressed={filtroElemento === el}
                        className={filtroElemento === el ? 'chip activa' : 'chip'}
                        onClick={() => setFiltroElemento(el)}
                      >
                        {el}
                      </button>
                    ))}
                  </div>
                  <p className="conteo" aria-live="polite">
                    Mostrando {criaturasFiltradas.length} de {criaturas.length}
                  </p>
                </div>
                {criaturasFiltradas.length === 0 ? (
                  <p className="vacio">
                    Ninguna criatura coincide con la búsqueda.{' '}
                    <button type="button" className="suave" onClick={() => { setBusqueda(''); setFiltroElemento('Todos') }}>
                      Limpiar filtros
                    </button>
                  </p>
                ) : (
                <ul className="lista">
                  {criaturasFiltradas.map((c, i) => {
                    const e = CRIATURAS[c.especie]
                    const enMaximo = c.nivel >= NIVEL_MAX
                    const marca = destacadas[c.id]
                    const porSeg = factorPasivo(mejoras) * aporteDe(c) * factorManada(mejoras, criaturas.length)
                    return (
                      <li key={c.id} className={`criatura ${marca ? marca.tipo : ''}`} style={{ '--d': `${(i * 0.45) % 3}s` }}>
                        <Creature clave={c.especie} size={90} genes={c.genes} />
                        <div className="datos">
                          <strong>{c.nombre}</strong>
                          <span><span className={`rareza r-${e.rareza}`}>{RAREZAS[e.rareza]}</span> {e.elemento}, {e.animal}</span>
                          <span>Nivel {c.nivel} de {NIVEL_MAX}, suma +{fmt(aporteDe(c))} por toque</span>
                          {c.genes && <span className="genes">Generación {c.gen}: +{c.genes.bonus}% de aporte, tamaño {c.genes.tam}%</span>}
                          {porSeg > 0 && <span>Junta +{fmtRate(porSeg)} por segundo</span>}
                        </div>
                        <div className="acciones">
                          <button disabled={ocupado || enMaximo} onClick={() => subirNivel(c)}>
                            {enMaximo ? 'Nivel máximo' : `Subir de nivel (${fmt(costoNivel(c, mejoras))})`}
                          </button>
                          <button className="suave" disabled={ocupado} onClick={() => liberar(c)}>Liberar</button>
                        </div>
                        {marca?.texto && <span className="nivel-up" aria-hidden="true">{marca.texto}</span>}
                      </li>
                    )
                  })}
                </ul>
                )}
                </>
              )}
            </section>

            <section className="panel" aria-labelledby="t-cruza">
              <h2 id="t-cruza">Cruza de criaturas</h2>
              <p className="ayuda">
                Elegí dos criaturas de nivel {NIVEL_CRUZA} o más. La cría hereda la mezcla de sus genes (color, tamaño y
                bonus de aporte) con una pequeña mutación al azar, y hay un 10% de chance de que nazca otra especie.
              </p>
              {aptas.length < 2 ? (
                <p className="vacio">Necesitás al menos dos criaturas de nivel {NIVEL_CRUZA}. Ahora tenés {aptas.length}.</p>
              ) : (
                <div className="cruza">
                  <label htmlFor="padre-a">Primera criatura</label>
                  <select id="padre-a" value={padreA} onChange={(ev) => setPadreA(ev.target.value)}>
                    <option value="">Elegí una…</option>
                    {aptas.map((c) => (
                      <option key={c.id} value={c.id} disabled={c.id === padreB}>{c.nombre} (nivel {c.nivel})</option>
                    ))}
                  </select>
                  <label htmlFor="padre-b">Segunda criatura</label>
                  <select id="padre-b" value={padreB} onChange={(ev) => setPadreB(ev.target.value)}>
                    <option value="">Elegí una…</option>
                    {aptas.map((c) => (
                      <option key={c.id} value={c.id} disabled={c.id === padreA}>{c.nombre} (nivel {c.nivel})</option>
                    ))}
                  </select>
                  {a && b && (
                    <div className="padres" aria-hidden="true">
                      <Creature clave={a.especie} size={70} genes={a.genes} />
                      <span>+</span>
                      <Creature clave={b.especie} size={70} genes={b.genes} />
                    </div>
                  )}
                  <button onClick={cruzarCriaturas} disabled={ocupado || !a || !b}>
                    {a && b ? `Cruzar (${fmt(costoDeCruza)})` : 'Cruzar'}
                  </button>
                  {lleno && <p className="ayuda">Tu criaturero está lleno: liberá una criatura para hacer lugar a la cría.</p>}
                </div>
              )}
            </section>
          </>
        )}

        {pestana === 'mejoras' && (
          <Mejoras mejoras={mejoras} energia={energia} ocupado={ocupado} onComprar={comprarMejora} />
        )}

        {pestana === 'dashboard' && (
          <Dashboard
            energia={energia} clicks={clicks} criaturas={criaturas} mejoras={mejoras}
            descubiertas={descubiertas} stats={stats} ocupado={ocupado} onReiniciar={reiniciar}
          />
        )}
      </div>

      {aviso && (
        <p className={`aviso ${aviso.tipo}`} role={aviso.tipo === 'error' ? 'alert' : 'status'}>
          <span className="icono" aria-hidden="true">{aviso.tipo === 'error' ? '!' : '✓'}</span>
          <span>{aviso.texto}</span>
          <button className="cerrar" onClick={() => setAviso(null)} aria-label="Cerrar aviso">×</button>
        </p>
      )}
    </main>
  )
}
