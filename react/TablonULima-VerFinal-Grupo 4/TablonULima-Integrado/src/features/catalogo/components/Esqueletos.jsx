// 3.3 Catálogo cargando: los esqueletos mantienen la altura de la tarjeta real para evitar saltos de maquetación.
export default function Esqueletos() {
  return (
    <div className="cat-layout" aria-busy="true">
      <aside className="cat-filtros cat-sk-panel" aria-hidden="true">
        <div className="sk-line w60" />
        {[90, 80, 90, 70, 85, 75, 60].map((w, i) => <div key={i} className={`sk-line w${w}`} />)}
        <div className="sk-block" />
        <div className="sk-line w50" />
        <div className="sk-line w90" /><div className="sk-line w70" />
      </aside>
      <section className="cat-contenido">
        <div className="cat-sk-chips" aria-hidden="true"><span /><span /><span /></div>
        <div className="cat-barra" aria-hidden="true"><div className="sk-line w30" /><div className="sk-select" /></div>
        <div className="cards-grid" aria-hidden="true">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="cat-sk-card">
              <div className="sk-img" />
              <div className="sk-line w90" />
              <div className="sk-line w40 sk-alto" />
              <div className="sk-line w60" />
            </div>
          ))}
        </div>
        <div className="cat-cargando" role="status">
          <span className="cat-spinner" aria-hidden="true" />
          Buscando avisos… los esqueletos mantienen la altura de la tarjeta real para evitar saltos de maquetación.
        </div>
      </section>
    </div>
  );
}
