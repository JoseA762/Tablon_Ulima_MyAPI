// Galería de fotografías con miniaturas y visor ampliado (sistema de diseño).
import { useEffect, useState } from 'react';
import { resolverFoto } from '../../data/imagenes';
import Modal from './Modal';

export default function Gallery({ fotos = [], titulo, overlay }) {
  const urls = fotos.map(resolverFoto).filter(Boolean);
  const [actual, setActual] = useState(0);
  const [visor, setVisor] = useState(false);

  useEffect(() => { setActual(0); }, [fotos.length, fotos[0]]); // eslint-disable-line react-hooks/exhaustive-deps

  const mover = paso => setActual(i => (i + paso + urls.length) % urls.length);

  if (!urls.length) {
    return <div className="gallery-main gallery-vacia">{overlay}<span>sin fotografías</span></div>;
  }

  return (
    <div className="gallery">
      <button type="button" className="gallery-main" onClick={() => setVisor(true)} aria-label="Abrir visor ampliado">
        <img src={urls[actual]} alt={`${titulo} — foto ${actual + 1} de ${urls.length}`} />
        {overlay}
        <span className="gallery-zoom" aria-hidden="true"><i className="fa-solid fa-magnifying-glass-plus" /></span>
      </button>
      {urls.length > 1 && (
        <div className="gallery-thumbs">
          {urls.map((u, i) => (
            <button key={u + i} type="button" className={`gallery-thumb${i === actual ? ' active' : ''}`} onClick={() => setActual(i)} aria-label={`Ver foto ${i + 1}`} aria-pressed={i === actual}>
              <img src={u} alt="" />
            </button>
          ))}
        </div>
      )}
      <Modal open={visor} title={titulo} subtitle={`Foto ${actual + 1} de ${urls.length}`} onClose={() => setVisor(false)} size="lg">
        <div className="gallery-visor">
          {urls.length > 1 && <button type="button" className="gallery-nav prev" onClick={() => mover(-1)} aria-label="Foto anterior">‹</button>}
          <img src={urls[actual]} alt={`${titulo} — foto ${actual + 1}`} />
          {urls.length > 1 && <button type="button" className="gallery-nav next" onClick={() => mover(1)} aria-label="Foto siguiente">›</button>}
        </div>
      </Modal>
    </div>
  );
}
