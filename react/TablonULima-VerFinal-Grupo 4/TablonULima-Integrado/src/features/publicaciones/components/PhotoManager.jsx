// 2.5 Carga de fotografías: zona para soltar archivos, progreso de subida, error con «Reintentar»,
// reordenamiento por arrastre (la barra terracota marca dónde se soltará) y «Hacer principal».
// Se usa en Nuevo aviso (variante compacta) y en la vista Fotografías del aviso (variante completa).
import { useEffect, useRef, useState } from 'react';
import { useToast } from '../../../context/ToastContext';
import { AVISO } from '../../../utils/constants';
import { resolverFoto } from '../../../data/imagenes';
import { optimizarFoto, readFileAsDataUrl } from '../../../utils/image';

let secuencia = 0;
const nuevoId = () => `foto-${Date.now()}-${(secuencia += 1)}`;

function validarArchivo(archivo) {
  if (!AVISO.fotoTipos.includes(archivo.type)) return 'Formato no permitido (solo JPG o PNG)';
  if (archivo.size > AVISO.fotoMaxBytes) return 'La imagen supera 5 MB';
  return '';
}

const aItems = fotos => fotos.map(src => ({ id: nuevoId(), src, estado: 'lista', progreso: 100 }));

export default function PhotoManager({ fotos, onChange, onPendientes, variante = 'compacta', error }) {
  const { showToast } = useToast();
  const [items, setItems] = useState(() => aItems(fotos));
  const [arrastrando, setArrastrando] = useState(null);   // id de la miniatura que se mueve
  const [destino, setDestino] = useState(null);           // { id, despues }
  const [sobreZona, setSobreZona] = useState(false);
  const inputRef = useRef(null);
  const reemplazarRef = useRef(null);                     // id de la miniatura con error a reintentar
  const timers = useRef({});
  const ultimoEmitido = useRef(fotos.join('|'));

  useEffect(() => () => Object.values(timers.current).forEach(clearInterval), []);

  // Si el padre carga otras fotos (p. ej. al terminar de leer el aviso), se reinicia la lista.
  useEffect(() => {
    if (fotos.join('|') !== ultimoEmitido.current) {
      ultimoEmitido.current = fotos.join('|');
      setItems(aItems(fotos));
    }
  }, [fotos]);

  // Avisa al padre las fotos listas (en orden) y si hay subidas en curso.
  useEffect(() => {
    const listas = items.filter(i => i.estado === 'lista').map(i => i.src);
    const clave = listas.join('|');
    if (clave !== ultimoEmitido.current) {
      ultimoEmitido.current = clave;
      onChange(listas);
    }
    onPendientes?.(items.some(i => i.estado === 'subiendo'));
  }, [items]); // eslint-disable-line react-hooks/exhaustive-deps

  const ocupadas = items.filter(i => i.estado !== 'error').length;
  const cambiarItem = (id, cambios) => setItems(prev => prev.map(i => (i.id === id ? { ...i, ...cambios } : i)));

  async function procesar(id, archivo) {
    try {
      const src = await optimizarFoto(await readFileAsDataUrl(archivo), 1000, 0.75);
      let progreso = 0;
      timers.current[id] = setInterval(() => {
        progreso = Math.min(100, progreso + 18 + Math.random() * 14);
        if (progreso >= 100) {
          clearInterval(timers.current[id]);
          delete timers.current[id];
          cambiarItem(id, { estado: 'lista', progreso: 100, src });
        } else {
          cambiarItem(id, { progreso: Math.round(progreso) });
        }
      }, 160);
    } catch {
      cambiarItem(id, { estado: 'error', error: 'No se pudo leer la imagen' });
    }
  }

  function agregar(lista, enLugarDe = null) {
    const archivos = [...lista];
    if (!archivos.length) return;
    const libres = AVISO.fotosMax - ocupadas;
    if (libres <= 0) {
      showToast(`Límite alcanzado. Ya tienes ${AVISO.fotosMax} de ${AVISO.fotosMax} fotografías; elimina una para agregar otra.`, 'warn');
      return;
    }
    if (archivos.length > libres) {
      showToast(`Límite alcanzado. Solo se agregarán ${libres} fotografía${libres === 1 ? '' : 's'} (máximo ${AVISO.fotosMax}).`, 'warn');
    }
    const nuevos = archivos.slice(0, libres).map(archivo => {
      const fallo = validarArchivo(archivo);
      return { id: nuevoId(), nombre: archivo.name, archivo, estado: fallo ? 'error' : 'subiendo', progreso: 0, error: fallo };
    });
    setItems(prev => {
      if (!enLugarDe) return [...prev, ...nuevos];
      const i = prev.findIndex(x => x.id === enLugarDe);
      return [...prev.slice(0, i), ...nuevos, ...prev.slice(i + 1)];
    });
    nuevos.filter(n => n.estado === 'subiendo').forEach(n => procesar(n.id, n.archivo));
    if (nuevos.some(n => n.estado === 'error')) showToast('Una imagen no se pudo subir. Revísala e inténtalo otra vez.', 'error');
  }

  const abrirSelector = (reemplazar = null) => {
    reemplazarRef.current = reemplazar;
    inputRef.current.click();
  };

  const alElegir = e => {
    agregar(e.target.files, reemplazarRef.current);
    reemplazarRef.current = null;
    e.target.value = '';
  };

  const quitar = id => {
    clearInterval(timers.current[id]);
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const hacerPrincipal = id => setItems(prev => [prev.find(i => i.id === id), ...prev.filter(i => i.id !== id)]);

  const mover = (id, paso) => setItems(prev => {
    const i = prev.findIndex(x => x.id === id);
    const j = i + paso;
    if (j < 0 || j >= prev.length) return prev;
    const copia = [...prev];
    [copia[i], copia[j]] = [copia[j], copia[i]];
    return copia;
  });

  // ===== Reordenar arrastrando miniaturas =====
  const esArchivo = e => [...(e.dataTransfer?.types || [])].includes('Files');

  const sobreMiniatura = (e, id) => {
    if (!arrastrando || esArchivo(e)) return;
    e.preventDefault();
    const r = e.currentTarget.getBoundingClientRect();
    setDestino({ id, despues: e.clientX > r.left + r.width / 2 });
  };

  const soltarMiniatura = e => {
    if (!arrastrando || !destino) return;
    e.preventDefault();
    e.stopPropagation();
    setItems(prev => {
      const movida = prev.find(i => i.id === arrastrando);
      const resto = prev.filter(i => i.id !== arrastrando);
      let pos = resto.findIndex(i => i.id === destino.id);
      if (pos < 0) return prev;
      if (destino.despues) pos += 1;
      return [...resto.slice(0, pos), movida, ...resto.slice(pos)];
    });
    terminarArrastre();
  };

  const terminarArrastre = () => { setArrastrando(null); setDestino(null); };

  // ===== Soltar archivos en la zona =====
  const sobreZonaArchivos = e => {
    if (!esArchivo(e)) return;
    e.preventDefault();
    setSobreZona(true);
  };
  const soltarArchivos = e => {
    if (!esArchivo(e)) return;
    e.preventDefault();
    setSobreZona(false);
    agregar(e.dataTransfer.files);
  };

  const completa = variante === 'completa';

  return (
    <div className={`fotos fotos-${variante}${error ? ' fotos-con-error' : ''}`}>
      <input ref={inputRef} type="file" accept="image/jpeg,image/png" multiple className="sr-only" tabIndex={-1} onChange={alElegir} />

      {(completa || items.length === 0) && (
        <button
          type="button"
          className={`fotos-zona${sobreZona ? ' activa' : ''}`}
          onClick={() => abrirSelector()}
          onDragOver={sobreZonaArchivos}
          onDragLeave={() => setSobreZona(false)}
          onDrop={soltarArchivos}
        >
          <span className="fotos-zona-icono" aria-hidden="true">↑</span>
          <b>Arrastra tus fotografías aquí</b>
          <span>o búscalas en tu dispositivo</span>
        </button>
      )}

      {items.length > 0 && (
        <>
          <div className="fotos-cabecera">
            <span className="eyebrow">{ocupadas} de {AVISO.fotosMax} fotografías</span>
            <span className="hint">Arrastra las miniaturas para reordenarlas. La primera será la portada.</span>
          </div>
          <ul className="fotos-grid" onDragOver={sobreZonaArchivos} onDrop={soltarArchivos}>
            {items.map((item, i) => (
              <li
                key={item.id}
                className={[
                  'foto-tile',
                  `foto-${item.estado}`,
                  arrastrando === item.id ? 'is-moviendo' : '',
                  destino?.id === item.id ? (destino.despues ? 'drop-despues' : 'drop-antes') : ''
                ].join(' ')}
                draggable={item.estado === 'lista'}
                onDragStart={e => { setArrastrando(item.id); e.dataTransfer.effectAllowed = 'move'; }}
                onDragOver={e => sobreMiniatura(e, item.id)}
                onDrop={soltarMiniatura}
                onDragEnd={terminarArrastre}
              >
                {item.estado === 'lista' && <img src={resolverFoto(item.src)} alt={`Fotografía ${i + 1}`} />}
                {item.estado === 'subiendo' && (
                  <div className="foto-progreso">
                    <span>Subiendo {item.progreso} %</span>
                    <progress className="foto-barra" value={item.progreso} max={100} aria-label={`Subiendo ${item.nombre}`} />
                  </div>
                )}
                {item.estado === 'error' && (
                  <div className="foto-fallo">
                    <b>No se pudo subir</b>
                    <span>{item.error}</span>
                    <button type="button" className="btn-link" onClick={() => abrirSelector(item.id)}>Reintentar</button>
                  </div>
                )}
                {i === 0 && item.estado === 'lista' && <span className="foto-principal">Principal</span>}
                {item.estado !== 'subiendo' && (
                  <button type="button" className="foto-quitar" aria-label={`Quitar fotografía ${i + 1}`} onClick={() => quitar(item.id)}>✕</button>
                )}
                {item.estado === 'lista' && (
                  <div className="foto-acciones">
                    <button type="button" aria-label="Mover a la izquierda" disabled={i === 0} onClick={() => mover(item.id, -1)}>‹</button>
                    {i > 0 && <button type="button" onClick={() => hacerPrincipal(item.id)}>Hacer principal</button>}
                    <button type="button" aria-label="Mover a la derecha" disabled={i === items.length - 1} onClick={() => mover(item.id, 1)}>›</button>
                  </div>
                )}
              </li>
            ))}
            {ocupadas < AVISO.fotosMax && (
              <li className="foto-tile foto-agregar">
                <button type="button" onClick={() => abrirSelector()}><span aria-hidden="true">+</span>Agregar</button>
              </li>
            )}
          </ul>
        </>
      )}
      {error && <span className="error-msg">{error}</span>}
      <p className="hint">Máximo {AVISO.fotosMax} imágenes, JPG o PNG de hasta 5 MB cada una.</p>
    </div>
  );
}
