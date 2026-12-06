const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3005';

const request = async (method, path, body) => {
  const headers = { 'Content-Type': 'application/json' };
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  let data = null;
  const text = await res.text();

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!res.ok) {
    const error = new Error(data?.message || data?.menssage || `HTTP ${res.status}`);
    throw error;
  }

  return data;
};

const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  delete: (path) => request('DELETE', path)
};

export const rechazarOfertasPorAviso = async (avisoId, motivo = '') => {
  const ofertas = await api.get('/ofertas');
  const activas = (Array.isArray(ofertas) ? ofertas : []).filter(
    (o) =>
      String(o.idAviso ?? o.avisoId) === String(avisoId) &&
      ['Recibida', 'Enviada', 'Contraofertada', 'recibida', 'enviada', 'contrafertada'].includes(o.estado)
  );

  let rechazadas = 0;
  for (const oferta of activas) {
    await api.put(`/ofertas/${oferta.id}`, {
      estado: 'Rechazada',
      motivoCierre: motivo
    });
    rechazadas += 1;
  }
  return rechazadas;
};

export default api;
