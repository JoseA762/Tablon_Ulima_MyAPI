// CONTRATO · Claves de almacenamiento local (1.ª entrega, sin servidor).
// Cada clave tiene un único dueño (ver CONTRATO.md). Cambiar una clave requiere acuerdo del grupo.
export const STORAGE_KEYS = {
  usuarios: 'tablon_users',              // HU-1 · Cuenta y acceso
  sesion: 'tablon_session',              // HU-1 · id del usuario en sesión (localStorage si «Recordarme», si no sessionStorage)
  intentosLogin: 'tablon_login_intentos', // HU-1 · intentos fallidos por correo (sessionStorage)
  avisos: 'tablon_avisos',               // HU-2 · Publicaciones
  favoritos: 'tablon_favoritos',         // HU-3 · Catálogo y búsqueda
  ofertas: 'tablon_ofertas',             // HU-4 · Ofertas
  acuerdos: 'tablon_acuerdos',           // HU-5 · Acuerdos de entrega
  calificaciones: 'tablon_calificaciones', // HU-6 · Reputación
  versionSemilla: 'tablon_seed_version'  // Núcleo · versión de los datos semilla cargados
};
