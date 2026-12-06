// HU-3 · Lógica pura del catálogo: filtros, orden y chips de «Filtros activos».
import { norm, solesCorto } from '../../utils/format';

export const TAM_PAGINA = 12;

export const ORDENES = {
  recientes: 'Más recientes',
  asc: 'Precio ascendente',
  desc: 'Precio descendente'
};

// Tope del control de precio: múltiplo de 50 por encima del aviso más caro (mínimo S/ 200).
export const precioTope = avisos => Math.max(200, Math.ceil(Math.max(0, ...avisos.map(a => a.precio || 0)) / 50) * 50);

// Búsqueda por texto en título y descripción (sin tildes ni mayúsculas); todas las palabras deben aparecer.
export function coincideTexto(aviso, q) {
  const palabras = norm(q).split(/\s+/).filter(Boolean);
  if (!palabras.length) return true;
  const texto = norm(`${aviso.titulo} ${aviso.descripcion} ${aviso.curso || ''} ${aviso.categoria}`);
  return palabras.every(p => texto.includes(p));
}

// f = { q, categorias[], curso, min, max, condiciones[] } · tope = valor que significa «sin límite»
export function filtrar(avisos, f, tope, { ignorarCategoria = false } = {}) {
  return avisos.filter(a =>
    coincideTexto(a, f.q) &&
    (ignorarCategoria || !f.categorias.length || f.categorias.includes(a.categoria)) &&
    (!f.curso || a.curso === f.curso) &&
    a.precio >= f.min &&
    (f.max >= tope || a.precio <= f.max) &&
    (!f.condiciones.length || f.condiciones.includes(a.condicion))
  );
}

export function ordenar(lista, orden) {
  const copia = [...lista];
  if (orden === 'asc') return copia.sort((a, b) => a.precio - b.precio);
  if (orden === 'desc') return copia.sort((a, b) => b.precio - a.precio);
  return copia.sort((a, b) => (b.publicadoEn || '').localeCompare(a.publicadoEn || ''));
}

export function chipsActivos(f, tope) {
  const chips = [];
  f.categorias.forEach(c => chips.push({ clave: `cat-${c}`, etiqueta: c, quitar: { categoria: c } }));
  if (f.curso) chips.push({ clave: 'curso', etiqueta: f.curso, quitar: { curso: true } });
  if (f.min > 0 || f.max < tope) {
    chips.push({ clave: 'precio', etiqueta: `${solesCorto(f.min)} – ${f.max >= tope ? `${solesCorto(tope)}+` : solesCorto(f.max)}`, quitar: { precio: true } });
  }
  f.condiciones.forEach(c => chips.push({ clave: `est-${c}`, etiqueta: c, quitar: { condicion: c } }));
  return chips;
}
