# Criaturero

Juego clicker hecho con React + Vite, Firebase (Authentication anónima y Cloud Firestore) y publicado en Vercel.
Tocás el orbe para juntar energía y comprás huevos de tres zonas (bosque, jungla y agua). Cada huevo trae al azar una criatura de su zona: la rompés a golpes y decidís si te la quedás o la dejás ir. Cada criatura suma energía extra por toque y puede subir de nivel.

## Pestañas

- **Juego:** orbe, tienda de huevos (con rareza y probabilidades), huevo activo y tu criaturero.
- **Mejoras:** árbol de mejoras con requisitos (ver abajo).
- **Dashboard:** resumen de la partida, origen de la energía (toques o producida sola), colección, aporte de cada criatura, progreso de mejoras y reinicio de la partida.

## Qué se guarda en Firebase

- `users/{uid}`: `energia`, `clicks`, `huevo` (tipo, criatura, golpes y golpes necesarios, o `null`), `mejoras` (nivel de cada mejora), `descubiertas` (criaturas que ya te salieron), `stats` (estadísticas del dashboard) y `updatedAt`.
- `users/{uid}/criaturas/{id}`: `nombre`, `especie`, `nivel`, `creadaEn`.

| Operación | Dónde |
|---|---|
| Consultar | `getDoc` y `onSnapshot` en `src/App.jsx` |
| Agregar | `quedarse()` |
| Modificar | `subirNivel()`, `comprarHuevo()`, `comprarMejora()` y el guardado automático de energía, golpes y estadísticas |
| Eliminar | `liberar()`, `dejarIr()` y `reiniciar()` |

Las compras, el nacimiento, subir de nivel, liberar y reiniciar usan `writeBatch` (operación atómica). La conexión con Firebase está en `src/firebase.js` y las reglas, que validan cada campo, en `firestore.rules`.

## Reglas del juego

- Cada toque da `(1 + la suma de aporte × nivel de tus criaturas) × multiplicador`. Los números grandes se abrevian (1,5K, 2M, 3B).
- Hay 3 huevos con 6 criaturas distintas cada uno, y dentro de cada huevo no se repite el elemento. Rarezas: Común, Raro y Legendario.
- Las criaturas se ven como siluetas (`???`) hasta que te salen por primera vez, aunque las dejes ir. Quedan en la colección.
- El huevo cuesta `precio base × (1 + 0,5 × criaturas que ya tenés)`. Precios base: bosque 20, jungla 3K, agua 60K. Máximo 6 criaturas (hasta 8 con «Nido grande»).
- La probabilidad de cada criatura es proporcional a `1 / aporte`, y los golpes para romper su huevo suben con la rareza.
- Subir de nivel cuesta `40 × aporte × nivel²` (nivel máximo 5). Liberar devuelve `5 × aporte × nivel`, muy por debajo de lo invertido, así que no se puede abusar.

| Huevo | Comunes (23,5% c/u) | Raros (11,8% c/u) | Legendaria (5,9%) |
|---|---|---|---|
| Bosque | Pardín, Roqui, Brisa: +1 | Hojita, Chispi: +2 | Brasita: +4 |
| Jungla | Perezín, Picoto, Trepi: +5 | Saltín, Camu: +10 | Manchas: +20 |
| Agua | Pufi, Pingüi, Pinzi: +25 | Gelly, Corali: +50 | Bubu: +100 |

## Árbol de mejoras

El costo del nivel siguiente es `base × crecimiento^nivel`, como en los clickers clásicos (costos que crecen de forma exponencial).

| Rama | Mejora | Niveles | Efecto | Requiere |
|---|---|---|---|---|
| Toque | Toque firme | 5 | +20% por toque por nivel | |
| Toque | Racha de suerte | 3 | 5% de chance por nivel de un toque x5 | Toque firme 2 |
| Nido | Nido eficiente | 5 | Huevos 8% más baratos por nivel | |
| Nido | Cascarón frágil | 4 | 10% menos golpes por nivel | Nido eficiente 1 |
| Nido | Entrenador | 5 | Subir de nivel 8% más barato por nivel | Nido eficiente 2 |
| Nido | Nido grande | 2 | +1 lugar por nivel | Nido eficiente 3 |
| Vida propia | Latido | 5 | Cada criatura junta sola 20% de su aporte por segundo por nivel | |
| Vida propia | Sueño tranquilo | 3 | Sin conexión rinde 25% + 15% por nivel, hasta 1 h + 1 h por nivel | Latido 1 |
| Vida propia | Manada unida | 3 | +5% de producción por criatura y por nivel | Latido 3 |

La producción pasiva requiere comprar «Latido». Al volver al juego se acredita lo producido desde el último guardado.

## Balance

Todos los valores están en `src/data.js`. Se calibraron con un simulador de jugador (toca 1, 2 o 4 veces por segundo y compra siguiendo una estrategia razonable). Con 4 toques por segundo la jungla se desbloquea a los 6 min, el agua a los 19 min y todo (colección y mejoras al máximo) a los 35 min. Con 2 toques por segundo tarda cerca de 65 min. Un jugador que juega 10 minutos y se va una hora no avanza más rápido por estar desconectado.

## Animaciones y avisos

Número flotante por toque, criaturas que respiran, huevo que cae y se sacude, nacimiento con chispas, salto al subir de nivel y vibración si falta energía (se desactivan con `prefers-reduced-motion`). Hay estado de guardado, pantalla de carga, avisos de éxito y error con botón para cerrar, y validación del apodo.

## Mejoras de la corrección

**Ingreso con cuenta (Firebase Authentication).** La app abre con una pantalla de ingreso con tres opciones:

- **Continuar con Google:** integración con la API de autenticación de Google (`signInWithPopup` y `GoogleAuthProvider`).
- **Mail y contraseña:** crear cuenta o ingresar (`createUserWithEmailAndPassword` y `signInWithEmailAndPassword`), con validación de los campos y mensajes de error claros.
- **Jugar como invitado:** sesión anónima. Un invitado puede pasar su partida a una cuenta de Google con «Guardar con Google» (`linkWithPopup`), que conserva el mismo usuario y sus datos.

Cada cuenta tiene su propia partida, porque los datos se guardan por `uid`. Así se puede pasar un usuario y contraseña de demo con una partida ya avanzada. Código: `src/components/Login.jsx` y el efecto de sesión en `src/App.jsx`.

**Cruza de criaturas (algoritmo genético simple).** Dos criaturas de nivel 3 o más pueden tener una cría. Cada criatura tiene genes: `tono` (color), `tam` (tamaño) y `bonus` (% extra de aporte). La cría:

- hereda el **promedio** de los genes de sus padres (recombinación),
- suma una **variación al azar** (mutación),
- tiene un 10 % de chance de nacer como **otra especie** del huevo de uno de sus padres,
- es de la **generación** siguiente a la de sus padres (G2, G3…).

Los genes cambian su apariencia (el tono rota los colores y el tamaño la escala) y su aporte, así que cada cría es única. La cruza cuesta 1,5 veces el huevo más caro de los padres. Código: `cruzar()` en `src/data.js` y la sección «Cruza de criaturas» en `src/App.jsx`.

**Buscador en «Mi criaturero».** Filtra las criaturas por nombre o animal y por elemento, con `useState`, `filter` y `map`.

## Ejecutar en local

1. `npm install`
2. Copiá `.env.example` a `.env` y completá los valores de `firebaseConfig` (sin comas ni comillas).
3. `npm run dev`

Si cambiás `.env`, reiniciá el servidor.

## Configurar Firebase

En Authentication → Sign-in method, habilitar **Anónimo**, **Correo electrónico/contraseña** y **Google**. Para el ingreso con Google, el dominio de Vercel tiene que estar en Authentication → Settings → Authorized domains.

1. En Firebase Console, creá un proyecto y registrá una app web con el botón `</>`.
2. Authentication → Método de acceso → habilitá **Anónimo**, **Correo electrónico/contraseña** y **Google**.
3. Firestore Database → creá la base `(default)`, edición Standard, región São Paulo, en modo producción.
4. Pestaña Reglas → pegá el contenido de `firestore.rules` y publicá. Las reglas no se despliegan con Vercel.

## Publicar en Vercel

1. Importá el repositorio. Preset Vite, build `npm run build`, salida `dist`.
2. En Settings → Environment Variables cargá las cuatro variables `VITE_FIREBASE_*` para Production.
3. Desplegá. Si cambiás variables después, usá Redeploy.

Con una cuenta de Google o de mail, la partida se puede seguir desde cualquier dispositivo. Como invitado, la partida queda solo en ese navegador.
