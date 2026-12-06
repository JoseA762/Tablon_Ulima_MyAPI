// Panel de filtros del catálogo (3.1 / 3.2): categoría con conteos, curso, rango de precio y estado del producto.
import { useEffect, useState } from 'react';
import { CATEGORIAS, CONDICIONES, CURSOS } from '../../../utils/constants';

// Campo «S/ 40»: se confirma al salir del campo o con Enter.
function PrecioInput({ valor, etiqueta, tope, onConfirmar }) {
  const [texto, setTexto] = useState(String(valor));
  useEffect(() => setTexto(String(valor)), [valor]);
  const confirmar = () => {
    const n = Number(texto.replace(/[^\d]/g, ''));
    if (texto.trim() === '' || Number.isNaN(n)) { setTexto(String(valor)); return; }
    onConfirmar(Math.min(tope, n));
  };
  return (
    <label className="cat-precio-box">
      <span>S/</span>
      <input type="text" inputMode="numeric" aria-label={etiqueta} value={texto}
        onChange={e => setTexto(e.target.value)} onBlur={confirmar} onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
    </label>
  );
}

export default function FiltrosSidebar({ filtros, conteos, tope, acciones }) {
  const { min, max } = filtros;
  const paso = tope > 500 ? 10 : 5;
  return (
    <aside className="cat-filtros" aria-label="Filtros del catálogo">
      <div className="cat-filtros-head">
        <h2>Filtros</h2>
        <button type="button" className="btn-link" onClick={acciones.limpiarFiltros}>Limpiar</button>
      </div>

      <fieldset className="cat-grupo">
        <legend className="cat-grupo-titulo">Categoría</legend>
        {CATEGORIAS.map(c => (
          <label key={c} className="cat-check">
            <input type="checkbox" checked={filtros.categorias.includes(c)} onChange={() => acciones.alternarCategoria(c)} />
            <span>{c}</span>
            <span className="cat-conteo">{conteos[c] || 0}</span>
          </label>
        ))}
      </fieldset>

      <div className="cat-grupo">
        <label className="cat-grupo-titulo" htmlFor="cat-curso">Curso asociado</label>
        <select id="cat-curso" value={filtros.curso} onChange={e => acciones.setCurso(e.target.value)}>
          <option value="">Todos los cursos</option>
          {CURSOS.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <fieldset className="cat-grupo">
        <legend className="cat-grupo-titulo">Rango de precio</legend>
        <div className="cat-rango">
          <input type="range" min={0} max={tope} step={paso} value={min} aria-label="Precio mínimo"
            onChange={e => acciones.setPrecio(Math.min(Number(e.target.value), max), max)} />
          <input type="range" min={0} max={tope} step={paso} value={max} aria-label="Precio máximo"
            onChange={e => acciones.setPrecio(min, Math.max(Number(e.target.value), min))} />
        </div>
        <div className="cat-precios">
          <PrecioInput valor={min} tope={tope} etiqueta="Precio mínimo en soles" onConfirmar={n => acciones.setPrecio(Math.min(n, max), max)} />
          <PrecioInput valor={max} tope={tope} etiqueta="Precio máximo en soles" onConfirmar={n => acciones.setPrecio(min, Math.max(n, min))} />
        </div>
      </fieldset>

      <fieldset className="cat-grupo">
        <legend className="cat-grupo-titulo">Estado del producto</legend>
        {CONDICIONES.map(c => (
          <label key={c} className="cat-check">
            <input type="checkbox" checked={filtros.condiciones.includes(c)} onChange={() => acciones.alternarCondicion(c)} />
            <span>{c}</span>
          </label>
        ))}
      </fieldset>
    </aside>
  );
}
