import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from './AuthContext';
import api from '../services/ofertasApi';
import {
  STORAGE_RECIBIDAS_KEY,
  STORAGE_ENVIADAS_KEY,
  esEstadoActivo,
  obtenerMontoVigente,
  normalizarPublicacionesRecibidas,
  normalizarOfertasEnviadas,
  cargarDesdeStorage,
  formatearFechaHoy,
  mapearOfertaApi
} from '../utils/ofertasHelpers.js';

const OfertaContext = createContext();

export const OfertaProvider = ({ children }) => {
  const [publicacionesRecibidas, setPublicacionesRecibidas] = useState(() =>
    cargarDesdeStorage(STORAGE_RECIBIDAS_KEY, [], normalizarPublicacionesRecibidas)
  );
  const [ofertasEnviadas, setOfertasEnviadas] = useState(() =>
    cargarDesdeStorage(STORAGE_ENVIADAS_KEY, [], normalizarOfertasEnviadas)
  );
  const [errorOferta, setErrorOferta] = useState(null);

  const { user } = useAuth();
  const usuarioActual = user ? `${user.nombres.split(' ')[0]} ${user.apellidos.split(' ')[0]}` : 'Rosa Quispe';

  const findAll = useCallback(async () => {
    setErrorOferta(null);
    const raw = await api.get('/ofertas');
    const lista = Array.isArray(raw) ? raw.map(mapearOfertaApi) : [];

    const enviadasApi = lista.filter(
      (r) => String(r.comprador || '').toLowerCase() === usuarioActual.toLowerCase()
    );
    const recibidasApi = lista.filter(
      (r) => String(r.comprador || '').toLowerCase() !== usuarioActual.toLowerCase()
    );

    setOfertasEnviadas(normalizarOfertasEnviadas(enviadasApi));

    const mapa = new Map();
    for (const r of recibidasApi) {
      const tituloClave = String(r.tituloAviso || '').trim().toLowerCase();
      const k = tituloClave || String(r.idAviso || '');
      if (!k) continue;

      if (!mapa.has(k)) {
        mapa.set(k, {
          idAviso: r.idAviso,
          tituloAviso: r.tituloAviso,
          precioPublicado: r.precioPedido,
          montoMinimo: r.montoMinimo,
          ofertas: []
        });
      }
      mapa.get(k).ofertas.push(r);
    }
    setPublicacionesRecibidas(normalizarPublicacionesRecibidas(Array.from(mapa.values())));

    return lista;
  }, [usuarioActual]);

  useEffect(() => {
    findAll().catch(() => {});
  }, [findAll]);

  useEffect(() => {
    localStorage.setItem(STORAGE_RECIBIDAS_KEY, JSON.stringify(publicacionesRecibidas));
  }, [publicacionesRecibidas]);

  useEffect(() => {
    localStorage.setItem(STORAGE_ENVIADAS_KEY, JSON.stringify(ofertasEnviadas));
  }, [ofertasEnviadas]);

  const ofertas = useMemo(() => {
    const deRecibidas = publicacionesRecibidas.flatMap((pub) => pub.ofertas || []);
    const mapa = new Map();
    for (const item of [...ofertasEnviadas, ...deRecibidas]) {
      if (item?.id != null && !mapa.has(item.id)) mapa.set(item.id, item);
    }
    return Array.from(mapa.values());
  }, [ofertasEnviadas, publicacionesRecibidas]);

  const mapRecibidas = (fn) =>
    setPublicacionesRecibidas((prev) =>
      normalizarPublicacionesRecibidas(prev.map((pub) => ({ ...pub, ofertas: pub.ofertas.map(fn) })))
    );

  const mapEnviadas = (fn) =>
    setOfertasEnviadas((prev) => normalizarOfertasEnviadas(prev.map(fn)));

  const actualizarEstadoOferta = async (id, nuevoEstado) => {
    const ahora = formatearFechaHoy();
    setErrorOferta(null);
    mapRecibidas((o) =>
      o.id === id ? { ...o, estado: nuevoEstado, esMejorOferta: false, fechaUltimoMovimiento: ahora.iso } : o
    );
    mapEnviadas((o) =>
      o.id === id ? { ...o, estado: nuevoEstado, fechaUltimoMovimiento: ahora.iso } : o
    );
    try {
      await api.put(`/ofertas/${id}`, {
        estado: nuevoEstado,
        motivoCierre: nuevoEstado === 'Rechazada' ? 'Rechazada por el vendedor' : undefined
      });
      await findAll();
    } catch (err) {
      setErrorOferta(err?.message || 'No se pudo actualizar el estado de la oferta.');
    }
  };

  const aceptarOferta = async (id) => {
    const ahora = formatearFechaHoy();
    setErrorOferta(null);
    setPublicacionesRecibidas((prev) =>
      normalizarPublicacionesRecibidas(
        prev.map((pub) => {
          if (!pub.ofertas.some((o) => o.id === id)) return pub;
          return {
            ...pub,
            ofertas: pub.ofertas.map((o) =>
              o.id === id
                ? { ...o, estado: 'Aceptada', esMejorOferta: false, fechaUltimoMovimiento: ahora.iso }
                : esEstadoActivo(o.estado)
                ? {
                    ...o,
                    estado: 'Rechazada',
                    esMejorOferta: false,
                    motivoCierre: 'El vendedor aceptó otra oferta en este aviso',
                    fechaUltimoMovimiento: ahora.iso
                  }
                : o
            )
          };
        })
      )
    );
    mapEnviadas((o) =>
      o.id === id ? { ...o, estado: 'Aceptada', fechaUltimoMovimiento: ahora.iso } : o
    );
    try {
      await api.put(`/ofertas/${id}/aceptar`);
      await findAll();
    } catch (err) {
      setErrorOferta(err?.message || 'No se pudo aceptar la oferta.');
    }
  };

  const retirarOfertaEnviada = async (id) => {
    setErrorOferta(null);
    setOfertasEnviadas((prev) => prev.filter((o) => o.id !== id));
    try {
      await api.delete(`/ofertas/${id}`);
      await findAll();
    } catch (err) {
      setErrorOferta(err?.message || 'No se pudo retirar la oferta.');
    }
  };

  const agregarMensajeHistorial = (id, nuevoMensaje) => {
    const msg = { ...nuevoMensaje, fecha: nuevoMensaje.fecha || formatearFechaHoy().fechaHora };
    const iso = formatearFechaHoy().iso;
    mapRecibidas((o) =>
      o.id === id ? { ...o, historial: [...(o.historial || []), msg], fechaUltimoMovimiento: iso } : o
    );
    mapEnviadas((o) =>
      o.id === id ? { ...o, historial: [...(o.historial || []), msg], fechaUltimoMovimiento: iso } : o
    );
  };

  const registrarContraoferta = async (id, nuevoMonto, textoMensaje) => {
    const ahora = formatearFechaHoy();
    const montoNum = Number(nuevoMonto);
    const texto = textoMensaje?.trim() || 'Propuesta de contraoferta enviada.';
    const msg = { emisor: usuarioActual, monto: montoNum, texto, fecha: ahora.fechaHora };
    setErrorOferta(null);
    mapRecibidas((o) =>
      o.id === id
        ? {
            ...o,
            contraofertaMonto: montoNum,
            estado: 'Contraofertada',
            fecha: ahora.soloFecha,
            fechaUltimoMovimiento: ahora.iso,
            historial: [...(o.historial || []), msg]
          }
        : o
    );
    mapEnviadas((o) =>
      o.id === id
        ? {
            ...o,
            contraofertaMonto: montoNum,
            estado: 'Contraofertada',
            fecha: ahora.soloFecha,
            fechaUltimoMovimiento: ahora.iso,
            historial: [...(o.historial || []), msg]
          }
        : o
    );
    try {
      await api.put(`/ofertas/${id}`, {
        contraofertaMonto: montoNum,
        estado: 'Contraofertada',
        emisor: usuarioActual,
        mensajeContra: texto
      });
      await findAll();
    } catch (err) {
      setErrorOferta(err?.message || 'No se pudo registrar la contraoferta.');
    }
  };

  const buscarOfertaActivaPorAviso = (idAviso, titulo) =>
    ofertasEnviadas.find(
      (o) =>
        esEstadoActivo(o.estado) &&
        ((idAviso && o.idAviso && String(o.idAviso) === String(idAviso)) ||
          (titulo && o.titulo && o.titulo.trim().toLowerCase() === titulo.trim().toLowerCase()))
    );

  const agregarOfertaEnviada = (nuevaOferta) => {
    setErrorOferta(null);
    const activa = buscarOfertaActivaPorAviso(nuevaOferta.idAviso, nuevaOferta.titulo);
    if (activa) {
      return {
        ok: false,
        ofertaExistente: activa,
        mensaje: `Ya tienes una oferta activa de S/ ${obtenerMontoVigente(activa).toFixed(2)} en este aviso.`
      };
    }
    const ahora = formatearFechaHoy();
    const montoNum = Number(nuevaOferta.montoOfertado || 0);
    const idAvisoNum = Number(String(nuevaOferta.idAviso || '0').replace(/\D/g, '')) || 1;
    const imagenResuelta =
      nuevaOferta.imagen || nuevaOferta.imagenAviso || 'http://localhost:3005/img/logo_ulima.png';
    const normalizada = {
      ...nuevaOferta,
      imagen: imagenResuelta,
      id: nuevaOferta.id || Date.now(),
      montoOfertado: montoNum,
      precioPedido: Number(nuevaOferta.precioPedido || montoNum),
      montoMinimo: Number(nuevaOferta.montoMinimo || 0),
      estado: 'Enviada',
      fecha: nuevaOferta.fecha || ahora.soloFecha,
      fechaUltimoMovimiento: ahora.iso,
      historial: nuevaOferta.historial?.length
        ? nuevaOferta.historial
        : [
            {
              emisor: usuarioActual,
              monto: montoNum,
              texto: nuevaOferta.mensaje || `Hola, te ofrezco S/ ${montoNum.toFixed(2)}.`,
              fecha: ahora.fechaHora
            }
          ]
    };

    setOfertasEnviadas((prev) => normalizarOfertasEnviadas([normalizada, ...prev]));
    api
      .post('/ofertas', {
        idAviso: idAvisoNum,
        tituloAviso: nuevaOferta.titulo || nuevaOferta.tituloAviso || 'Aviso',
        imagenAviso: imagenResuelta,
        compradorNombre: usuarioActual,
        compradorCalificacion: '4.5 ★',
        vendedorNombre: nuevaOferta.vendedor || 'Vendedor',
        precioPedido: normalizada.precioPedido,
        montoMinimo: normalizada.montoMinimo,
        montoOfertado: montoNum,
        estado: 'Enviada',
        mensaje: nuevaOferta.mensaje || `Hola, te ofrezco S/ ${montoNum.toFixed(2)}.`
      })
      .then((creada) => {
        if (creada?.id) {
          mapEnviadas((item) => (item.id === normalizada.id ? { ...item, id: creada.id } : item));
        }
        return findAll();
      })
      .catch((err) => {
        setErrorOferta(err?.message || 'No se pudo registrar la oferta en el servidor.');
      });

    return {
      ok: true,
      oferta: normalizada,
      mensaje: `Tu oferta de S/ ${montoNum.toFixed(2)} se envió. Te avisaremos cuando el vendedor responda.`
    };
  };

  return (
    <OfertaContext.Provider
      value={{
        usuarioActual,
        ofertas,
        publicacionesRecibidas,
        ofertasEnviadas,
        errorOferta,
        findAll,
        actualizarEstadoOferta,
        aceptarOferta,
        retirarOfertaEnviada,
        agregarMensajeHistorial,
        registrarContraoferta,
        agregarOfertaEnviada,
        buscarOfertaActivaPorAviso
      }}
    >
      {children}
    </OfertaContext.Provider>
  );
};

export const useOferta = () => useContext(OfertaContext);
