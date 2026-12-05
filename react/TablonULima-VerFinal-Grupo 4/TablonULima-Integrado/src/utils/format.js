// Formatos compartidos: montos «S/ 1,250.00», fechas DD/MM/AAAA, nombres e iniciales.

export const soles = n =>
  'S/ ' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// «S/ 40» (sin decimales) para chips y rangos
export const solesCorto = n => 'S/ ' + Math.round(Number(n || 0)).toLocaleString('en-US');

const pad = n => String(n).padStart(2, '0');

// Acepta ISO completo o 'AAAA-MM-DD'. Devuelve 'DD/MM/AAAA'.
export function fecha(valor) {
  if (!valor) return '—';
  const d = aFecha(valor);
  if (Number.isNaN(d.getTime())) return '—';
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

export function hora(valor) {
  if (!valor) return '';
  const d = aFecha(valor);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const fechaHora = valor => (valor ? `${fecha(valor)} · ${hora(valor)}` : '—');

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

// «marzo de 2026»
export function mesAnio(valor) {
  if (!valor) return '—';
  const d = aFecha(valor);
  return `${MESES[d.getMonth()]} de ${d.getFullYear()}`;
}

// «Jueves 03/09/2026»
export const diaFecha = valor => (valor ? `${DIAS[aFecha(valor).getDay()]} ${fecha(valor)}` : '—');

// 'AAAA-MM-DD' se interpreta como fecha local (no UTC) para no correr un día.
export function aFecha(valor) {
  if (valor instanceof Date) return valor;
  if (typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    const [y, m, d] = valor.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date(valor);
}

// 'AAAA-MM-DD' de una fecha local
export function isoDia(d = new Date()) {
  const f = aFecha(d);
  return `${f.getFullYear()}-${pad(f.getMonth() + 1)}-${pad(f.getDate())}`;
}

export const sumarDias = (valor, dias) => {
  const d = new Date(aFecha(valor).getTime());
  d.setDate(d.getDate() + dias);
  return d;
};

export const sumarHoras = (valor, horas) => new Date(aFecha(valor).getTime() + horas * 3600 * 1000);

// «Cálculo» → «calculo»: búsquedas sin tildes ni mayúsculas.
export const norm = s =>
  (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

export const nombreCompleto = u => (u ? `${u.nombres} ${u.apellidos}` : '');

// «Rosa Quispe»: primer nombre y primer apellido
export const nombreCorto = u => (u ? `${u.nombres.split(' ')[0]} ${u.apellidos.split(' ')[0]}` : '');

export const iniciales = u => (u ? (u.nombres[0] + u.apellidos[0]).toUpperCase() : '');

export const puntaje = n => (n === null || n === undefined ? '—' : Number(n).toFixed(1));
