# Contrato técnico del grupo — Tablón ULima

Este documento es la **interfaz entre las seis historias**. Define rutas, almacenamiento, entidades, servicios y
componentes compartidos. Cambiarlo requiere acuerdo del grupo (un PR que lo revisen al menos dos integrantes).

## 1. Estructura y dueños

```
src/
├─ main.jsx, App.jsx, index.css        ← núcleo (no se edita en las ramas de historia)
├─ routes/                             ← núcleo: registro de módulos, protección por rol, puente de integración
├─ context/                            ← núcleo: AuthContext, ToastContext, DialogContext
├─ services/                           ← núcleo: capa de datos (un servicio por entidad)
├─ hooks/                              ← núcleo: useForm, useData (lectura reactiva de las colecciones)
├─ data/                               ← núcleo: seed.json (datos semilla) e imagenes.js
├─ utils/                              ← núcleo: constants (rutas y valores), format, validators, image
├─ components/shared/, components/layout/  ← núcleo: módulo compartido (tarjeta, galería, badges, diálogos…)
└─ features/
   ├─ cuenta/          ← Parte 1 · HU-1 Cuenta y acceso
   ├─ publicaciones/   ← Parte 2 · HU-2 Publicaciones
   ├─ catalogo/        ← Parte 3 · HU-3 Catálogo y búsqueda
   ├─ ofertas/         ← Parte 4 · HU-4 Ofertas
   ├─ acuerdos/        ← Parte 5 · HU-5 Acuerdos de entrega
   └─ reputacion/      ← Parte 6 · HU-6 Reputación
```

**Regla de oro:** cada rama solo crea o modifica archivos dentro de **su** carpeta `src/features/<modulo>/`
(y borra su código anterior). El núcleo viaja idéntico en las seis ramas: Git fusiona sin conflictos los cambios
idénticos, así que no importa el orden en que se integren.

## 2. Registro de rutas (sin tocar App.jsx)

Cada módulo exporta su lista de rutas en `src/features/<modulo>/routes.jsx`. `src/routes/registry.jsx` las descubre
con `import.meta.glob` y `App.jsx` las monta. La protección por rol se declara en la ruta:

```jsx
export default [
  { path: '/favoritos', element: <FavoritosPage />, roles: ['USUARIO'] }, // RequireRole
  { path: '/login', element: <LoginPage />, guestOnly: true },            // GuestOnly
];
export const Global = MiComponente;                  // opcional: se monta una vez en toda la app
export const slots = { 'oferta.enviar': EnviarOfertaModal }; // opcional: componente que otra historia usa
```

| Módulo | Rutas (ver `RUTAS` en `src/utils/constants.js`) |
| --- | --- |
| cuenta | `/` · `/login` · `/registro` · `/recuperar` · `/mi-cuenta` · `/acceso-denegado` · `/admin` · `*` (404) |
| publicaciones | `/mis-publicaciones` · `/publicar` · `/mis-publicaciones/:id/editar` · `/mis-publicaciones/:id/fotografias` |
| catalogo | `/catalogo` (filtros en la URL: `?q=&categoria=&curso=&min=&max=&condicion=&orden=&p=`) · `/catalogo/aviso/:id` · `/catalogo/vendedor/:id` · `/favoritos` |
| ofertas | `/ofertas?tab=recibidas\|enviadas&aviso=` · `/ofertas/:id` (hilo de negociación) |
| acuerdos | `/acuerdos` · `/acuerdos/:id` · `/acuerdos/:id/coordinar` · `/acuerdos/:id/generado` |
| reputacion | `/calificaciones` · `/calificaciones/calificar/:acuerdoId` · `/perfil/:userId` |

Todas las rutas de usuario llevan `roles: ['USUARIO']` (incluida `/acuerdos`). Sin sesión se va a `/login`
(y se vuelve a la ruta pedida al ingresar); con un rol no permitido se va a `/acceso-denegado`.

**Slots** (un módulo usa un componente de otro sin importarlo directamente; `getSlot()` se llama dentro del componente):

| Slot | Dueño | Props | Lo usa |
| --- | --- | --- | --- |
| `oferta.enviar` | ofertas (4.5) | `aviso`, `onClose()`, `onSent(oferta)` | catalogo, botón «Ofertar» del detalle |

## 3. Almacenamiento local (1.ª entrega)

Solo `src/services/storage.js` toca `localStorage`. Claves en `src/services/keys.js`:

| Clave | Dueño | Contenido |
| --- | --- | --- |
| `tablon_users` | HU-1 | `Usuario[]` |
| `tablon_session` | HU-1 | id del usuario (texto). «Recordarme» = localStorage; si no, sessionStorage |
| `tablon_login_intentos` | HU-1 | intentos fallidos por correo (sessionStorage) |
| `tablon_avisos` | HU-2 | `Aviso[]` |
| `tablon_favoritos` | HU-3 | `{ [userId]: [{ avisoId, guardadoEn, avisadoVendido }] }` |
| `tablon_ofertas` | HU-4 | `Oferta[]` |
| `tablon_acuerdos` | HU-5 | `Acuerdo[]` |
| `tablon_calificaciones` | HU-6 | `Calificacion[]` |
| `tablon_seed_version` | núcleo | versión de los datos semilla cargados |

Todo persiste al recargar. Los datos semilla están en `src/data/seed.json` (fechas relativas a hoy, fotos `img:<archivo>`).
«Restablecer datos de demostración» (en el inicio de sesión) vuelve a cargarlos.

## 4. Entidades

Fechas en ISO 8601; `fecha` de encuentro en `AAAA-MM-DD`; montos en soles (número).

**Usuario** `{ id, nombres, apellidos, correo, password, carrera, ciclo, telefono, puntoEncuentroPreferido, rol: 'USUARIO'|'ADMINISTRADOR', bloqueado, verificado, foto, creadoEn, tiempoRespuesta, reputacionPrevia: { total, suma, cerrados, distribucion[5] } }`

**Aviso** `{ id, vendedorId, titulo, descripcion, categoria, curso|null, condicion, precio, aceptaOfertas, minimo|null, fotos: string[] (la 1.ª es la portada), estado: 'borrador'|'publicado'|'pausado'|'reservado'|'vendido', creadoEn, actualizadoEn, publicadoEn, vendidoEn }`
Transiciones del dueño: borrador→publicado · publicado⇄pausado · publicado/pausado→vendido. `reservado` lo pone HU-4 al aceptar una oferta;
HU-5 lo devuelve a `publicado` (cancelación) o lo pasa a `vendido` (entrega confirmada por ambos).

**Oferta** `{ id, avisoId, compradorId, vendedorId, aviso: { titulo, precio, minimo }, estado: 'enviada'|'contraofertada'|'aceptada'|'rechazada'|'vencida'|'retirada', turno: 'vendedor'|'comprador'|null, montoComprador, montoVendedor, montoFinal, acuerdoId, historial: [{ autorId, tipo: 'oferta'|'contraoferta'|'aceptada'|'rechazada'|'retirada'|'vencida', monto, mensaje, fecha }], creadaEn, actualizadaEn, venceEn }`
Reglas: una oferta activa por aviso y comprador · monto entre el mínimo y el precio pedido · se retira solo si el vendedor no respondió ·
vence a los 7 días sin respuesta · al aceptar se genera el acuerdo, el aviso queda reservado y las demás ofertas activas se rechazan.

**Acuerdo** `{ id: 'A-0000', ofertaId, avisoId, vendedorId, compradorId, monto, aviso: { titulo, precio, categoria, curso, condicion }, estado: 'por_coordinar'|'propuesta'|'acordado'|'entregado'|'cancelado', propuesta: { lugar, fecha, franja, mensaje, autorId, enviadaEn }|null, encuentro: { lugar, fecha, franja }|null, codigoEntrega, fueAcordado, confirmaciones: { vendedor, comprador }, cancelacion: { motivo, comentario, autorId, fecha, sinPenalidad }|null, historial: [{ tipo, texto, autorId, fecha }], creadoEn, coordinarAntesDe, entregadoEn }`

**Calificación** `{ id, acuerdoId, autorId, destinatarioId, rolDestinatario, puntaje 1-5, destacados[], comentario (≤300, sin teléfonos ni correos), creadaEn, editadaEn, editableHasta (entrega + 7 días) }`
Vendedor confiable: más de 10 acuerdos cerrados y promedio ≥ 4.5.

## 5. Servicios (capa de datos)

Las vistas **leen** con los hooks de `src/hooks/useData.js` (`useAvisos`, `useOfertas`, `useAcuerdos`, `useCalificaciones`,
`useFavoritos(userId)`, `useUsuario(id)`, `useReputacion(userId)`) y **escriben** solo con los servicios. Los servicios validan
las reglas («en el servidor») y lanzan `Error` con un mensaje listo para mostrar (y `error.errores` por campo cuando aplica).

| Servicio | Funciones principales |
| --- | --- |
| `userService` | `getUsers` · `findByEmail` · `findById` · `createUser` · `updateUser` · `perfilPublico` · sesión |
| `avisosService` | `validarAviso` · `crear` · `actualizar` · `guardarFotos` · `cambiarEstado` · `eliminar` · `duplicar` · `minimoDe` · `TRANSICIONES` |
| `favoritosService` | `deUsuario` · `esFavorito` · `alternar` · `quitar` · `marcarAvisados` |
| `ofertasService` | `crear` · `retirar` · `contraofertar` · `aceptar` · `rechazar` · `recibidas` · `enviadas` · `activaDe` · `validarMonto` · `montoActual` · `vencerPendientes` |
| `acuerdosService` | `proponer` · `aceptarPropuesta` · `validarCodigo` · `confirmarEntrega` · `cancelar` · `estadoPara` · `pendiente` · `rolEn` · `contraparteId` |
| `calificacionesService` | `calificar` · `editar` · `eliminar` · `emitidas` · `recibidas` · `pendientes` · `reputacion` · `editable` |

En la 2.ª entrega estos servicios llaman a la API REST; las vistas no cambian.

## 6. Módulo compartido (`src/components/shared`)

`AvisoCard` (tarjeta de aviso) · `Gallery` (galería con visor ampliado) · `StatusBadge` (estado con texto y color) ·
`Modal` · `EmptyState` (ícono, título, texto y una acción) · `Pagination` + `paginar()` · `Stars` · `UserAvatar` ·
`Breadcrumb` · `FormField` · `PasswordField`. Encabezado y pie en `src/components/layout`.

- Notificaciones: `const { showToast } = useToast(); showToast('Tu aviso se publicó correctamente.', 'success' | 'error' | 'info' | 'warn')`.
- Confirmaciones: `const { confirm } = useDialog(); if (await confirm({ title, message, confirmLabel, tone: 'danger', typeToConfirm: 'ELIMINAR' })) …`
- **Prohibido** `alert()`, `confirm()` del navegador, manipular el DOM con `document.querySelector` y estilos en línea:
  cada módulo tiene su hoja de estilos con prefijo propio (`cuenta-`, `pub-`, `cat-`, …).

## 7. Puente de integración y limpieza final

`src/routes/legacyBridge.jsx` monta las vistas anteriores de una historia **mientras su carpeta `features/` no esté en main**.
Así main funciona después de cada fusión, en cualquier orden. Cuando una rama borra su código anterior, su entrada desaparece sola.

Cuando las seis ramas estén fusionadas, el integrador hace un último PR «Limpieza del puente de integración» que:
1. borra `src/routes/legacyBridge.jsx` y sus importaciones en `App.jsx` (`legacyRoutes`, `TablonAnterior`, `useTablonAnterior`) y `main.jsx` (`LegacyProviders`);
2. borra `src/pages/catalogo/imagenes.js` y `src/context/AcuerdoContext.jsx` (los conservan las partes 3 y 5 porque los usan las versiones anteriores de Calificaciones y Ofertas).
