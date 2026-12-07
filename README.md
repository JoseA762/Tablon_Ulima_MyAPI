# Tablón ULima — API REST (Grupo 4)

Node.js + Express 5 + Sequelize (PostgreSQL) con **capas planas** (patrón del curso):
**rutas → controlador → repositorio (`RepositoryBase.js`) → modelo**, configuración en `src/config/database.js`.
Como **extensión documentada**, entre el controlador y el repositorio se mantiene una capa de **servicios**
(reglas de negocio y transacciones que cruzan historias) y una de **validators** (validaciones del contrato).
Es la evolución de `my-api` (módulo de ofertas) a las seis historias del contrato.

## Estructura

```
app.js                       ← Express (CORS, JSON, /img, rutas /api, errores)
index.js                     ← arranque local: conecta a PostgreSQL, node-cron y listen
api/index.js                 ← entrada para Vercel (exporta la app de ../app.js)
src/
├─ config/                   ← env.js · database.js (Sequelize) · sequelize-cli.cjs
├─ models/                   ← un modelo por tabla + relaciones.js (asociaciones y export de modelos)
├─ repositories/             ← RepositoryBase.js + <modulo>.repository.js
├─ controllers/              ← <modulo>.controller.js (solo llaman al servicio y responden)
├─ routes/                   ← <modulo>.routes.js
├─ services/                 ← <modulo>.service.js (extensión: lógica de negocio y transacciones)
├─ validators/               ← <modulo>.validators.js
├─ middlewares/              ← auth.js (JWT) · roles.js · validar.js · errores.js
├─ jobs/vencimientos.js      ← node-cron: vence ofertas sin respuesta (7 días)
├─ utils/                    ← httpError, constantes del contrato, formatos, ids, jwt
├─ database/
│  ├─ migrations/            ← 01-usuarios … 06-calificaciones (orden de dependencias)
│  ├─ seeders/               ← carga data/seed.json con contraseñas cifradas (bcrypt)
│  ├─ data/seed.json         ← datos semilla del contrato (fechas relativas a hoy)
│  └─ semilla.cjs            ← lógica de carga (la usan el seeder y POST /api/demo/restablecer)
└─ tests/
   ├─ unit/validadores.test.js  ← pruebas de validaciones (npm test, sin base de datos)
   ├─ unit/totp.test.js         ← pruebas de verificación en dos pasos (cifrado, códigos, validadores)
   └─ pruebas.http              ← recorrido completo para la extensión REST Client
```

Módulos: cuenta (HU-1) · publicaciones (HU-2) · catalogo (HU-3) · ofertas (HU-4) · acuerdos (HU-5) · reputacion (HU-6) · sistema.

**Regla de oro:** los controladores no importan modelos ni repositorios; cada repositorio solo consulta las tablas de su
historia. Si una historia necesita cambiar algo de otra (p. ej. aceptar una oferta reserva el aviso y crea el acuerdo),
el **servicio** llama al servicio de esa historia dentro de la misma **transacción de Sequelize**.

## Arranque local

Requiere Node.js 20.19+ (o 22.12+) y PostgreSQL 14+.

```bash
npm install
cp .env.example .env            # completa DB_PASSWORD (o DATABASE_URL) y JWT_SECRET (obligatorio en producción)
createdb tablon_ulima_db        # o créala desde pgAdmin
npm run db:migrate              # crea las 10 tablas
npm run db:seed                 # carga la semilla (18 usuarios, 32 avisos, ofertas, acuerdos, calificaciones)
npm run dev                     # http://localhost:3005  ·  salud: GET /api/salud
npm test                        # pruebas de validaciones
```

`npm run db:reset` deshace todo, vuelve a migrar y a sembrar.

## Despliegue en Vercel

1. Crea la base de datos PostgreSQL en la nube (Neon o Vercel Postgres) y copia su cadena de conexión.
2. Desde tu computadora, con `DATABASE_URL` de la nube en `.env`: `npm run db:migrate && npm run db:seed`.
3. Importa este repositorio en Vercel (sin framework). Variables de entorno: `DATABASE_URL`, `JWT_SECRET` (sin él la API no arranca en Vercel),
   `CORS_ORIGIN` (URL exacta del frontend, con https y sin «/» final), `CRON_SECRET`, `CRON_HABILITADO=false`, `PERMITIR_RESET_DEMO=false`
   (con `true` cualquiera puede borrar la base) y, opcional, `TOTP_ENC_KEY`. Usa Node 22.x. Cambiar una variable exige volver a desplegar.
   En la nube el SSL se activa solo y el pool baja a 2 conexiones. Los previews de Vercel tienen otra URL: si los usas, agrégala a `CORS_ORIGIN`.
4. `vercel.json` envía todas las rutas a `api/index.js` y programa `GET /api/tareas/vencer-ofertas` con Vercel Cron
   (en el plan gratuito, una vez al día). Además, cada consulta de ofertas vence las pendientes.

## Verificación en dos pasos

TOTP compatible con Google Authenticator (librería `otplib`, ventana de ±1 paso; QR con `qrcode`). Es opcional por usuario y nadie la tiene activa en la semilla.

- **Secretos:** se guardan cifrados con AES-256-GCM (`iv:tag:cipher` en base64) en `usuarios.totp_secret` / `totp_pendiente`. La clave es `TOTP_ENC_KEY`
  (32 bytes en hex, opcional); si falta se deriva con sha256 de `JWT_SECRET`. Los 10 códigos de respaldo (`XXXX-XXXX`) se guardan como hashes bcrypt y se consumen al usarse.
  Ninguna respuesta expone secretos ni hashes (la cuenta solo muestra `dosPasos: true|false`).
- **Migración:** `20261201000011-01-usuarios-2fa.cjs` (ejecuta `npm run db:migrate`).
- **Inicio de sesión:** si la cuenta tiene 2FA, `POST /api/auth/login` responde `{ requiere2fa: true, desafio }` (JWT de 5 min con propósito `2fa`, que no autentica rutas).
  El segundo paso cuenta contra el mismo contador de intentos y bloqueo de 5 min (423) del inicio de sesión.

| Método y ruta | Descripción |
| --- | --- |
| `POST /api/auth/login/2fa` `{ desafio, codigo }` | Segundo paso (código de 6 dígitos o de respaldo) → `200 { token, usuario }` · 401 desafío vencido o código malo (`restantes`) · 403 cuenta bloqueada · 423 bloqueo temporal |
| `POST /api/usuarios/me/2fa/configuracion` | Autenticado → `200 { secreto, otpauthUrl, qr }` (secreto pendiente) · 409 si ya está activa |
| `POST /api/usuarios/me/2fa/activacion` `{ codigo }` | Confirma con un código de la app → `200 { codigosRespaldo }` (única vez) · 400 `errores.codigo` · 409 sin configuración pendiente o ya activa |
| `DELETE /api/usuarios/me/2fa` `{ password, codigo }` | Desactiva y borra secretos → 204 · 400 `errores.password` o `errores.codigo` · 409 si no está activa |

## Códigos HTTP

200 lectura y edición · 201 creación (registro, aviso, oferta, aceptación que crea el acuerdo, confirmación,
calificación, favorito) · 204 sin contenido (eliminar favorito o calificación, cambiar o recuperar contraseña) ·
400 validación (con `errores` por campo) · 401 sin sesión o token vencido · 403 rol o dueño incorrecto, cuenta bloqueada
o plazo vencido · 404 no existe · 409 conflicto (duplicado, transición de estado no permitida, oferta ya activa) ·
423 bloqueo temporal tras 5 intentos fallidos de inicio de sesión.

## Integrantes

| Integrante | Historia |
| --- | --- |
| Leonardo Aaron Saenz Sevillano | HU-1 · Cuenta y acceso |
| Sebastian Solorzano Sullca | HU-2 · Publicaciones |
| Carlos Gustavo Osorio Yovera | HU-3 · Catálogo y búsqueda |
| José Ariel Ramos García | HU-4 · Ofertas |
| Freddy Axel Albites Montalvo | HU-5 · Acuerdos de entrega |
| Alvaro Ernesto Marroquin Ramos | HU-6 · Reputación |
