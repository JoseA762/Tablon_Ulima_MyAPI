// Registro de módulos (contrato). Cada historia vive en src/features/<modulo>/ y declara sus rutas en
// src/features/<modulo>/routes.jsx. App.jsx las descubre solo: ninguna rama edita App.jsx para agregar rutas,
// así las seis ramas se fusionan en main sin conflictos.
//
// routes.jsx exporta:
//   default  → [{ path, element, roles?: ['USUARIO'], guestOnly?: true }]
//   Global   → (opcional) componente que se monta una vez en toda la app (avisos, temporizadores…)
//   slots    → (opcional) { 'nombre.del.slot': Componente } para que otra historia lo use sin importarlo directo
const modulos = import.meta.glob('../features/*/routes.jsx', { eager: true });

export const FEATURES = Object.entries(modulos)
  .map(([ruta, m]) => ({
    nombre: ruta.split('/')[2],
    rutas: m.default || [],
    Global: m.Global || null,
    slots: m.slots || {}
  }))
  .sort((a, b) => a.nombre.localeCompare(b.nombre));

export const hasFeature = nombre => FEATURES.some(f => f.nombre === nombre);

export const featureRoutes = FEATURES.flatMap(f => f.rutas.map(r => ({ ...r, modulo: f.nombre })));

// Slots del contrato (llamar a getSlot dentro del componente, nunca al cargar el módulo):
//   'oferta.enviar' (HU-4) → <Comp aviso onClose onSent />  modal «Enviar una oferta» (4.5)
export function getSlot(nombre) {
  for (const f of FEATURES) if (f.slots[nombre]) return f.slots[nombre];
  return null;
}

export function FeatureGlobals() {
  return FEATURES.filter(f => f.Global).map(f => <f.Global key={f.nombre} />);
}
