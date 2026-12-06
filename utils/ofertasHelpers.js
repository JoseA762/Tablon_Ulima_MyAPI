export const STORAGE_RECIBIDAS_KEY = 'umarket_ofertas_recibidas_v1';
export const STORAGE_ENVIADAS_KEY = 'umarket_ofertas_enviadas_v1';
export const SIETE_DIAS_MS = 7 * 24 * 60 * 60 * 1000;
export const ESTADOS_ACTIVOS = ['recibida', 'enviada', 'contraofertada'];

export const esEstadoActivo = (estado) =>
  ESTADOS_ACTIVOS.includes(String(estado || '').toLowerCase().trim());

export const obtenerMontoVigente = (oferta) =>
  Number(oferta.contraofertaMonto ?? oferta.montoOfertado ?? 0);

const parsearFechaOferta = (oferta) => {
  if (oferta.fechaUltimoMovimiento) {
    const t = new Date(oferta.fechaUltimoMovimiento).getTime();
    if (!isNaN(t)) return t;
  }
  if (typeof oferta.fecha === 'string' && oferta.fecha.includes('/')) {
    const [dd, mm, yyyy] = oferta.fecha.split('/').map(Number);
    if (dd && mm && yyyy) return new Date(yyyy, mm - 1, dd).getTime();
  }
  return Date.now();
};

export const aplicarVencimiento = (oferta) => {
  if (!esEstadoActivo(oferta.estado)) return oferta;
  if (Date.now() - parsearFechaOferta(oferta) >= SIETE_DIAS_MS) {
    return {
      ...oferta,
      estado: 'Vencida',
      esMejorOferta: false,
      motivoCierre: 'Venció por falta de respuesta a los 7 días'
    };
  }
  return oferta;
};

export const normalizarPublicacionesRecibidas = (lista) =>
  lista.map((pub) => {
    const conVencimiento = pub.ofertas.map(aplicarVencimiento);
    const tieneAceptada = conVencimiento.some((o) => String(o.estado).toLowerCase() === 'aceptada');
    const ordenadas = [...conVencimiento].sort((a, b) => {
      const aAct = esEstadoActivo(a.estado) ? 1 : 0;
      const bAct = esEstadoActivo(b.estado) ? 1 : 0;
      return aAct !== bAct ? bAct - aAct : obtenerMontoVigente(b) - obtenerMontoVigente(a);
    });
    const mejorActiva = !tieneAceptada ? ordenadas.find((o) => esEstadoActivo(o.estado)) : null;

    return {
      ...pub,
      ofertas: ordenadas.map((o) => ({
        ...o,
        esMejorOferta: Boolean(mejorActiva && o.id === mejorActiva.id)
      }))
    };
  });

export const normalizarOfertasEnviadas = (lista) => lista.map(aplicarVencimiento);

export const cargarDesdeStorage = (key, fallback, normalizador) => {
  try {
    const guardado = localStorage.getItem(key);
    if (guardado) {
      const parsed = JSON.parse(guardado);
      if (Array.isArray(parsed)) return normalizador(parsed);
    }
  } catch (err) {
    console.error(`Error leyendo ${key} de localStorage:`, err);
  }
  return normalizador(fallback);
};

export const formatearFechaHoy = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  const soloFecha = `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
  return { soloFecha, fechaHora: `${soloFecha} ${p(d.getHours())}:${p(d.getMinutes())}`, iso: d.toISOString() };
};

export const mapearOfertaApi = (item) => {
  const fechaBase = item.fechaUltimoMovimiento || item.fechaCreacion || new Date().toISOString();
  const d = new Date(fechaBase);
  const p = (n) => String(n).padStart(2, '0');

  return {
    id: item.id,
    idAviso: item.idAviso,
    titulo: item.tituloAviso,
    tituloAviso: item.tituloAviso,
    comprador: item.compradorNombre,
    vendedor: item.vendedorNombre,
    calificacion: item.compradorCalificacion || '',
    fecha: item.fecha || `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`,
    fechaUltimoMovimiento: fechaBase,
    precioPedido: Number(item.precioPedido ?? 0),
    montoMinimo: Number(item.montoMinimo ?? 0),
    montoOfertado: Number(item.montoOfertado ?? 0),
    contraofertaMonto:
      item.contraofertaMonto !== null && item.contraofertaMonto !== undefined
        ? Number(item.contraofertaMonto)
        : null,
    estado: item.estado || 'Enviada',
    esMejorOferta: Boolean(item.esMejorOferta),
    motivoCierre: item.motivoCierre || '',
    imagen: item.imagenAviso || '/img/logo_ulima.png',
    historial: Array.isArray(item.historial) ? item.historial : []
  };
};