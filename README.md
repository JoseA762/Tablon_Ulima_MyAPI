# Proyecto_Programacion_Web — Tablón ULima

Plataforma web para que estudiantes de la Universidad de Lima compren y vendan libros, calculadoras, instrumentos y
materiales de segunda mano. Proyecto del curso Programación Web (2026-2), Tema 3 · Grupo 4.

## Cómo levantar la aplicación

La aplicación está en la subcarpeta **`react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado`** (las comillas son
necesarias por los espacios del nombre):

```bash
cd "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado"
npm install
npm run dev
```

Abre `http://localhost:5173`. Cuentas de demostración y detalles en el
[README de la aplicación](react/TablonULima-VerFinal-Grupo%204/TablonULima-Integrado/README.md).

## Integrantes y responsabilidades

| Parte | Historia | Integrante | Rama | Carpeta |
| --- | --- | --- | --- | --- |
| 1 | HU-1 · Cuenta y acceso (vistas 1.1–1.8) | _(nombre y apellido)_ | `parte-1-cuenta` | `src/features/cuenta` |
| 2 | HU-2 · Publicaciones (vistas 2.1–2.6) | _(nombre y apellido)_ | `parte-2-publicaciones` | `src/features/publicaciones` |
| 3 | HU-3 · Catálogo y búsqueda (vistas 3.1–3.8) | _(nombre y apellido)_ | `parte-3-catalogo` | `src/features/catalogo` |
| 4 | HU-4 · Ofertas (vistas 4.1–4.5) | _(nombre y apellido)_ | `parte-4-ofertas` | `src/features/ofertas` |
| 5 | HU-5 · Acuerdos de entrega (vistas 5.1–5.5) | _(nombre y apellido)_ | `parte-5-acuerdos` | `src/features/acuerdos` |
| 6 | HU-6 · Reputación (vistas 6.1–6.3) | _(nombre y apellido)_ | `parte-6-reputacion` | `src/features/reputacion` |

El núcleo compartido (servicios de datos, contextos, componentes comunes, encabezado y pie) es responsabilidad de todo el grupo.

## Cómo trabajamos en Git

1. `main` siempre compila y funciona. Nadie hace commits directos en `main`.
2. Cada integrante trabaja en su rama (`parte-N-tema`) y solo modifica su carpeta `src/features/<modulo>/`.
3. Commits pequeños con mensajes que describen el cambio (`feat(ofertas): bandeja de ofertas recibidas agrupada por aviso`).
   No se suben archivos por la web («Add files via upload») ni se borran en bloque.
4. La integración se hace con un **pull request** hacia `main`, revisado y aprobado por otro integrante.
5. Nunca se suben `node_modules/`, `dist/` ni archivos `.env` (ver `.gitignore`).

Las reglas técnicas que permiten fusionar las seis ramas sin conflictos están en el
[contrato del grupo](react/TablonULima-VerFinal-Grupo%204/TablonULima-Integrado/CONTRATO.md).
