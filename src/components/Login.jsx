import { useState } from 'react'
import {
  GoogleAuthProvider, createUserWithEmailAndPassword, signInAnonymously,
  signInWithEmailAndPassword, signInWithPopup,
} from 'firebase/auth'
import { auth } from '../firebase'
import Creature from './Creature'

// Traduce los códigos de error de Firebase Authentication a mensajes claros.
export function mensajeAuth(error) {
  const mensajes = {
    'auth/invalid-credential': 'El mail o la contraseña no son correctos.',
    'auth/wrong-password': 'El mail o la contraseña no son correctos.',
    'auth/user-not-found': 'No hay una cuenta con ese mail. Creala con «Crear cuenta».',
    'auth/email-already-in-use': 'Ya existe una cuenta con ese mail. Ingresá con «Ingresar».',
    'auth/invalid-email': 'El mail no tiene un formato válido.',
    'auth/weak-password': 'La contraseña tiene que tener al menos 6 caracteres.',
    'auth/too-many-requests': 'Demasiados intentos. Esperá un momento y probá de nuevo.',
    'auth/popup-closed-by-user': 'Cerraste la ventana de Google antes de terminar.',
    'auth/popup-blocked': 'El navegador bloqueó la ventana de Google. Permití las ventanas emergentes.',
    'auth/unauthorized-domain': 'Este dominio no está autorizado en Firebase (Authentication → Settings → Authorized domains).',
    'auth/operation-not-allowed': 'Este método de ingreso no está habilitado en Firebase (Authentication → Sign-in method).',
    'auth/network-request-failed': 'No hay conexión. Revisá tu internet.',
    'auth/credential-already-in-use': 'Esa cuenta de Google ya tiene su propia partida. Cerrá sesión e ingresá con Google.',
  }
  return mensajes[error?.code] || `No se pudo iniciar sesión${error?.code ? ` (código: ${error.code})` : ''}.`
}

const MAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Pantalla de ingreso: Google (API de autenticación externa), mail y contraseña, o invitado (anónimo).
export default function Login() {
  const [modo, setModo] = useState('ingresar') // 'ingresar' | 'crear'
  const [email, setEmail] = useState('')
  const [clave, setClave] = useState('')
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [tocado, setTocado] = useState(false)

  // Validaciones en vivo del formulario.
  const errorMail = email && !MAIL_OK.test(email.trim()) ? 'Escribí un mail válido, por ejemplo nombre@mail.com.' : ''
  const errorClave = clave && clave.length < 6 ? 'La contraseña tiene que tener al menos 6 caracteres.' : ''
  const completo = MAIL_OK.test(email.trim()) && clave.length >= 6

  async function intentar(accion) {
    setOcupado(true)
    setError('')
    try {
      await accion()
      // Si sale bien, onAuthStateChanged (en App) detecta el usuario y carga su partida.
    } catch (err) {
      console.error('[Criaturero] Falló el ingreso:', err)
      setError(mensajeAuth(err))
      setOcupado(false)
    }
  }

  const conMail = (ev) => {
    ev.preventDefault()
    setTocado(true)
    if (!completo) return
    const correo = email.trim()
    intentar(() => (modo === 'crear'
      ? createUserWithEmailAndPassword(auth, correo, clave)
      : signInWithEmailAndPassword(auth, correo, clave)))
  }

  const conGoogle = () => intentar(() => signInWithPopup(auth, new GoogleAuthProvider()))
  const comoInvitado = () => intentar(() => signInAnonymously(auth))

  return (
    <main className="centro">
      <section className="panel login">
        <div className="login-cabeza">
          <Creature clave="pardin" size={84} />
          <div>
            <h1>Criaturero</h1>
            <p>Ingresá para guardar tu partida y seguirla desde cualquier dispositivo.</p>
          </div>
        </div>

        <button type="button" className="google" onClick={conGoogle} disabled={ocupado}>
          <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
            <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
            <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
            <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
          </svg>
          Continuar con Google
        </button>

        <p className="separador"><span>o con tu mail</span></p>

        <div className="modos" role="group" aria-label="Elegí una opción">
          <button type="button" className={modo === 'ingresar' ? 'chip activa' : 'chip'} aria-pressed={modo === 'ingresar'} onClick={() => setModo('ingresar')}>Ingresar</button>
          <button type="button" className={modo === 'crear' ? 'chip activa' : 'chip'} aria-pressed={modo === 'crear'} onClick={() => setModo('crear')}>Crear cuenta</button>
        </div>

        <form onSubmit={conMail} noValidate className="form-login">
          <label htmlFor="login-mail">Mail</label>
          <input
            id="login-mail" type="email" autoComplete="email" value={email}
            onChange={(ev) => setEmail(ev.target.value)}
            aria-invalid={errorMail || (tocado && !email) ? 'true' : 'false'}
          />
          {(errorMail || (tocado && !email)) && <p className="campo-error">{errorMail || 'Escribí tu mail.'}</p>}

          <label htmlFor="login-clave">Contraseña</label>
          <input
            id="login-clave" type="password" value={clave}
            autoComplete={modo === 'crear' ? 'new-password' : 'current-password'}
            onChange={(ev) => setClave(ev.target.value)}
            aria-invalid={errorClave || (tocado && !clave) ? 'true' : 'false'}
          />
          {(errorClave || (tocado && !clave)) && <p className="campo-error">{errorClave || 'Escribí tu contraseña.'}</p>}

          <button type="submit" disabled={ocupado}>
            {ocupado ? 'Ingresando…' : modo === 'crear' ? 'Crear cuenta' : 'Ingresar'}
          </button>
        </form>

        {error && <p className="aviso-inline" role="alert">{error}</p>}

        <button type="button" className="suave" onClick={comoInvitado} disabled={ocupado}>
          Jugar como invitado
        </button>
        <p className="nota">Como invitado, la partida queda solo en este navegador. Después podés guardarla con Google.</p>
      </section>
    </main>
  )
}
