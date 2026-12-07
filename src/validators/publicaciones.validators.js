// HU-2 · Validaciones del servidor para avisos (mismas reglas que validarAviso del frontend).
import { AVISO, CATEGORIAS, CONDICIONES, ESTADOS_AVISO } from '../utils/constantes.js';

const FOTO_RE = /^(img:[\w-]+|data:image\/(png|jpe?g|webp);base64,)/;
const FOTO_MAX_CHARS = 7_000_000; // ~5 MB por fotografía en base64

const vacio = v => v === '' || v === null || v === undefined;

// Reglas para publicar. Devuelve { campo: 'mensaje' } (vacío si es válido).
export function validarAviso(d) {
  const e = {};
  const titulo = (d.titulo || '').trim();
  const descripcion = (d.descripcion || '').trim();
  const precio = Number(d.precio);
  const minimo = Number(d.minimo);
  if (titulo.length < AVISO.tituloMin) e.titulo = `El título debe tener al menos ${AVISO.tituloMin} caracteres e incluir autor o modelo.`;
  else if (titulo.length > AVISO.tituloMax) e.titulo = `El título no puede superar ${AVISO.tituloMax} caracteres.`;
  if (descripcion.length < AVISO.descripcionMin) e.descripcion = `Describe el producto con al menos ${AVISO.descripcionMin} caracteres.`;
  else if (descripcion.length > AVISO.descripcionMax) e.descripcion = `La descripción no puede superar ${AVISO.descripcionMax} caracteres.`;
  if (!CATEGORIAS.includes(d.categoria)) e.categoria = 'Este campo es obligatorio.';
  if (!CONDICIONES.includes(d.condicion)) e.condicion = 'Elige el estado del producto.';
  if (vacio(d.precio) || !(precio > 0)) e.precio = 'Ingresa un precio mayor que S/ 0.00.';
  else if (precio > AVISO.precioMax) e.precio = `El precio no puede superar S/ ${AVISO.precioMax.toLocaleString('en-US')}.00.`;
  if (d.aceptaOfertas) {
    if (vacio(d.minimo) || !(minimo > 0)) e.minimo = 'Ingresa el monto mínimo que aceptarás.';
    else if (precio > 0 && minimo > precio) e.minimo = 'El mínimo no puede ser mayor que el precio pedido.';
  }
  const fotos = validarFotos(d.fotos || []);
  if (fotos) e.fotos = fotos;
  else if (!d.fotos || d.fotos.length === 0) e.fotos = 'Necesitas al menos una fotografía para publicar.';
  return e;
}

// Formato de las fotografías. Devuelve '' si son válidas.
export function validarFotos(fotos) {
  if (!Array.isArray(fotos)) return 'Las fotografías no tienen un formato válido.';
  if (fotos.length > AVISO.fotosMax) return `Puedes subir como máximo ${AVISO.fotosMax} fotografías.`;
  if (fotos.some(f => typeof f !== 'string' || !FOTO_RE.test(f))) return 'Solo se aceptan fotografías JPG o PNG.';
  if (fotos.some(f => f.length > FOTO_MAX_CHARS)) return 'Cada fotografía puede pesar como máximo 5 MB.';
  return '';
}

// Formato mínimo del cuerpo (también para borradores, que pueden estar incompletos).
export function validarCuerpoAviso(d) {
  const e = {};
  if (d.titulo !== undefined && typeof d.titulo !== 'string') e.titulo = 'El título debe ser texto.';
  if ((d.titulo || '').trim().length > AVISO.tituloMax) e.titulo = `El título no puede superar ${AVISO.tituloMax} caracteres.`;
  if ((d.descripcion || '').trim().length > AVISO.descripcionMax) e.descripcion = `La descripción no puede superar ${AVISO.descripcionMax} caracteres.`;
  if (!vacio(d.categoria) && !CATEGORIAS.includes(d.categoria)) e.categoria = 'Categoría no válida.';
  if (!vacio(d.condicion) && !CONDICIONES.includes(d.condicion)) e.condicion = 'Estado del producto no válido.';
  if (!vacio(d.precio) && (!(Number(d.precio) >= 0) || Number(d.precio) > AVISO.precioMax)) e.precio = 'Precio no válido.';
  if (!vacio(d.minimo) && !(Number(d.minimo) >= 0)) e.minimo = 'Monto mínimo no válido.';
  if (d.fotos !== undefined) {
    const f = validarFotos(d.fotos);
    if (f) e.fotos = f;
  }
  if (d.estado !== undefined && !['borrador', 'publicado'].includes(d.estado)) e.estado = 'Un aviso nuevo solo puede guardarse como borrador o publicarse.';
  return e;
}

export function validarCambioEstado(d) {
  return ESTADOS_AVISO.includes(d.estado) ? {} : { estado: 'Estado no válido.' };
}

export function validarCuerpoFotos(d) {
  const f = validarFotos(d.fotos);
  return f ? { fotos: f } : {};
}
