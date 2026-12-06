# Parte 2 · Publicaciones (HU-2) — guía de integración

Rama: `parte-2-publicaciones` · Carpeta propia: `src/features/publicaciones/` · Vistas 2.1 a 2.6

## Contenido de este paquete

Este paquete lleva **solo** el núcleo compartido y la carpeta de la Parte 2 (`src/features/publicaciones/`). **No incluye** el código anterior de las otras partes (`pages/auth`, `pages/catalogo`, `components/Ofertas`, `pages/acuerdos`, `pages/ratings`, sus contextos y datos de ejemplo): ya están en `main` y, si otro integrante los reemplazó o borró, este paquete no los vuelve a traer.

> **Importante:** copia el contenido **encima** del repositorio (combinar/reemplazar archivos). No sustituyas la carpeta completa del repositorio por este paquete: borrarías el trabajo de las demás partes. Antes de hacer commit, revisa `git status`: solo deben aparecer archivos del núcleo (si `main` aún no los tiene) y de `src/features/publicaciones/`.

## Observaciones del profesor que atiende esta parte

- G2: el módulo TablonApp.jsx + legacy.js (unas 3000 líneas de HTML y manipulación directa del DOM dentro de React) se reescribió como componentes con estado; usa el AuthContext del grupo y ya no repite el login ni el registro.
- G1 (1): se elimina la causa del regreso a /catalogo al recargar (legacy.js ejecutaba goHome() al iniciar).
- G1 (5): los avisos se guardan en el servicio compartido de avisos, así que el catálogo muestra lo creado en «Mis publicaciones».
- G1 (3/4): se usan las notificaciones y los diálogos del grupo (sin alert/confirm) y todo persiste en localStorage.
- G2: sin estilos en línea (hoja publicaciones.css con prefijo pub-).

## Qué cambia

- 2.1 Mis publicaciones: filtros por estado con conteos, búsqueda, tabla con ofertas activas por aviso, paginación y menú Acciones (ver, editar, fotografías, cambiar estado, ver ofertas, duplicar, eliminar). Filtros en la URL.
- 2.2 Estado vacío con «Crear mi primer aviso».
- 2.3 Nuevo aviso y edición: secciones Producto, Condición, Precio y Fotografías, contador del título, rango de precio sugerido y vista previa con la tarjeta compartida.
- 2.4 Validación junto a cada campo, resumen «Campos por corregir»; el borrador sí se guarda con errores. Las reglas son las del servicio (validarAviso).
- 2.5 Fotografías: arrastrar archivos, progreso de subida, error con «Reintentar», reordenar arrastrando (barra terracota), «Hacer principal», máximo 6 de 5 MB.
- 2.6 Cambio de estado (borrador→publicado, publicado⇄pausado, vendido) avisando de las ofertas que quedan sin efecto; eliminación con «ELIMINAR» que rechaza las ofertas activas. Duplicar como borrador.

## Archivos de la parte (dentro de `react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/`)

**Creados:**

- `src/features/publicaciones/components/AccionesMenu.jsx`
- `src/features/publicaciones/components/CambiarEstadoModal.jsx`
- `src/features/publicaciones/components/PhotoManager.jsx`
- `src/features/publicaciones/pages/AvisoFormPage.jsx`
- `src/features/publicaciones/pages/FotografiasPage.jsx`
- `src/features/publicaciones/pages/MisPublicacionesPage.jsx`
- `src/features/publicaciones/publicaciones.css`
- `src/features/publicaciones/routes.jsx`

**Eliminados (código anterior reemplazado):**

- `src/modules/tablon`

**Se conserva a propósito:** nada del módulo anterior; las direcciones antiguas (/tablon, /tablon/publicaciones, /tablon/publicar, /fotografias) redirigen a las nuevas.


**Núcleo compartido** (llega idéntico en las seis partes; si otra rama ya lo integró, Git no mostrará diferencias):

- `CONTRATO.md` (nuevo)
- `README.md` (modificado)
- `VERIFICACION.md` (modificado)
- `index.html` (modificado)
- `package.json` (modificado)
- `public/favicon.svg` (nuevo)
- `public/img/logo-tablon.svg` (nuevo)
- `src/App.jsx` (modificado)
- `src/components/layout/Footer.jsx` (modificado)
- `src/components/layout/Header.jsx` (modificado)
- `src/components/shared/AvisoCard.jsx` (nuevo)
- `src/components/shared/Breadcrumb.jsx` (nuevo)
- `src/components/shared/EmptyState.jsx` (nuevo)
- `src/components/shared/FormField.jsx` (nuevo)
- `src/components/shared/Gallery.jsx` (nuevo)
- `src/components/shared/Modal.jsx` (nuevo)
- `src/components/shared/Pagination.jsx` (nuevo)
- `src/components/shared/PasswordField.jsx` (nuevo)
- `src/components/shared/Stars.jsx` (nuevo)
- `src/components/shared/StatusBadge.jsx` (nuevo)
- `src/components/shared/UserAvatar.jsx` (nuevo)
- `src/components/shared/index.js` (nuevo)
- `src/context/AuthContext.jsx` (modificado)
- `src/context/DialogContext.jsx` (nuevo)
- `src/context/ToastContext.jsx` (modificado)
- `src/data/imagenes.js` (nuevo)
- `src/data/seed.json` (nuevo)
- `src/hooks/useData.js` (nuevo)
- `src/index.css` (modificado)
- `src/main.jsx` (modificado)
- `src/routes/ProtectedRoute.jsx` (modificado)
- `src/routes/legacyBridge.jsx` (nuevo)
- `src/routes/registry.jsx` (nuevo)
- `src/services/acuerdosService.js` (nuevo)
- `src/services/avisosService.js` (nuevo)
- `src/services/calificacionesService.js` (nuevo)
- `src/services/favoritosService.js` (nuevo)
- `src/services/keys.js` (nuevo)
- `src/services/ofertasService.js` (nuevo)
- `src/services/seed.js` (nuevo)
- `src/services/storage.js` (nuevo)
- `src/services/userService.js` (modificado)
- `src/utils/constants.js` (modificado)
- `src/utils/format.js` (nuevo)
- `src/utils/image.js` (modificado)
- `.github/pull_request_template.md` (raíz del repositorio)
- `.gitignore` (raíz del repositorio)
- `README.md` (raíz del repositorio)
- `docs/integracion/parte-2.md` (esta guía)

## Pasos en Git (commits pequeños, sin subir por la web)

```bash
git checkout main && git pull
git checkout -b parte-2-publicaciones
# Copia el contenido de parte-2.zip sobre el repositorio (reemplazando archivos) y luego:
git rm -r --quiet --ignore-unmatch "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/modules/tablon"
git add .gitignore README.md .github "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/CONTRATO.md" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/README.md" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/VERIFICACION.md" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/package.json" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/index.html" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/public" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/main.jsx" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/App.jsx" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/index.css" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/routes" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/context" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/services" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/hooks" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/data" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/utils" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/components/shared" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/components/layout"
git commit -m "chore(nucleo): contrato compartido del grupo (servicios, contextos, componentes y registro de rutas)"
git add "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/features/publicaciones/routes.jsx" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/features/publicaciones/pages/MisPublicacionesPage.jsx" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/features/publicaciones/components/AccionesMenu.jsx" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/features/publicaciones/components/CambiarEstadoModal.jsx"
git commit -m "feat(publicaciones): Mis publicaciones con filtros, acciones y cambio de estado (2.1, 2.2, 2.6)"
git add "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/features/publicaciones/pages/AvisoFormPage.jsx"
git commit -m "feat(publicaciones): nuevo aviso y edición con validación en línea (2.3, 2.4)"
git add "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/features/publicaciones/components/PhotoManager.jsx" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/features/publicaciones/pages/FotografiasPage.jsx" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/features/publicaciones/publicaciones.css"
git commit -m "feat(publicaciones): carga y reordenamiento de fotografías (2.5)"
git add -A "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src" docs
git commit -m "refactor(publicaciones): retira el código anterior reemplazado por features/publicaciones y documenta la integración"
git merge main   # trae lo ya integrado por otras ramas (no genera conflictos) y deja el PR solo con tu parte
git push -u origin parte-2-publicaciones
```

Luego abre el pull request hacia `main`, completa la plantilla y pide la revisión de otro integrante.

## Cómo probarla

1. Como Rosa abre /mis-publicaciones y recarga: se mantiene la ruta y el filtro elegido.
2. Publica un aviso vacío: se marcan los campos y aparece el resumen; guarda el borrador igualmente.
3. Completa el aviso con una foto y publícalo: aparece en /catalogo al buscar su título.
4. Pausa la calculadora ClassWiz: el modal avisa que 2 ofertas quedarán sin efecto.
5. Elimina un aviso: el botón se habilita solo al escribir ELIMINAR.
6. Como Diego (sin avisos) abre /mis-publicaciones: estado vacío 2.2.
