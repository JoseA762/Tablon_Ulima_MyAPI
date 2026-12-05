# Tablón ULima — aplicación React (Grupo 4)

Aplicación React + Vite + React Router. Esta carpeta es la que se levanta:
`react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado`.

## Cómo ejecutarla

Requiere Node.js 18 o superior.

```bash
cd "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado"
npm install
npm run dev        # abre http://localhost:5173
npm run build      # compila en dist/ (no se sube al repositorio)
```

## Cuentas de demostración

| Rol | Correo | Contraseña | Para probar |
| --- | --- | --- | --- |
| Usuario (vendedora) | 20201234@aloe.ulima.edu.pe | Rosa1234 | Mis publicaciones, ofertas recibidas, acuerdos, calificaciones |
| Usuario (comprador) | 20204455@aloe.ulima.edu.pe | Diego1234 | Catálogo, favoritos, oferta activa, ofertas enviadas |
| Administrador | 20150001@aloe.ulima.edu.pe | Admin1234 | Vista principal del administrador y acceso denegado |
| Cuenta bloqueada | 20226677@aloe.ulima.edu.pe | Kevin1234 | Inicio de sesión rechazado |

Los datos viven en el navegador (`localStorage`) y se conservan al recargar. En la pantalla de inicio de sesión,
«Restablecer datos de demostración» vuelve a cargar `src/data/seed.json`.

## Organización

- `src/features/<modulo>/`: una carpeta por historia (cuenta, publicaciones, catalogo, ofertas, acuerdos, reputacion), con sus
  páginas, componentes, estilos y `routes.jsx`.
- Núcleo compartido: `src/services` (datos), `src/context` (sesión, notificaciones, diálogos), `src/components/shared`
  (tarjeta de aviso, galería, badges, modal, estado vacío…), `src/routes` (registro de módulos y protección por rol).

Las reglas para trabajar sin pisarse (rutas, claves de almacenamiento, entidades, servicios y componentes compartidos)
están en **[CONTRATO.md](./CONTRATO.md)**.
