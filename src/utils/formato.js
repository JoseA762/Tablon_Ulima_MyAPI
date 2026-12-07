// Formatos compartidos con el frontend (src/utils/format.js).

export const soles = n =>
  'S/ ' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const pad = n => String(n).padStart(2, '0');

// 'AAAA-MM-DD' se interpreta como fecha local para no correr un día.
export function aFecha(valor) {
  if (valor instanceof Date) return valor;
  if (typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    const [y, m, d] = valor.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date(valor);
}

export function fecha(valor) {
  if (!valor) return '—';
  const d = aFecha(valor);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

// Zona horaria del negocio (Perú, UTC-5). El servidor en la nube corre en UTC.
export const ZONA = process.env.APP_TIMEZONE || 'America/Lima';

// 'AAAA-MM-DD'. Sin argumento devuelve «hoy» en Lima (no en la zona del servidor).
export function isoDia(d) {
  if (d === undefined) return new Date().toLocaleDateString('en-CA', { timeZone: ZONA });
  const f = aFecha(d);
  return `${f.getFullYear()}-${pad(f.getMonth() + 1)}-${pad(f.getDate())}`;
}

export const sumarDias = (valor, dias) => {
  const d = new Date(aFecha(valor).getTime());
  d.setDate(d.getDate() + dias);
  return d;
};

export const sumarHoras = (valor, horas) => new Date(aFecha(valor).getTime() + horas * 3600 * 1000);

// Números de la BD (DECIMAL llega como texto) a número o null.
export const num = v => (v === null || v === undefined ? null : Number(v));

// Fechas de la BD a ISO (o null).
export const iso = v => (v ? new Date(v).toISOString() : null);
