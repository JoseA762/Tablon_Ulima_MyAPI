// Paginación compartida: «Mostrando 1–12 de 24 resultados  ‹ 1 2 ›»
export default function Pagination({ page, totalPages, onChange, info }) {
  return (
    <div className="pagination">
      {info && <span className="pagination-info">{info}</span>}
      <nav className="pagination-controls" aria-label="Paginación">
        <button type="button" className="page-btn" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Página anterior">‹</button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
          <button key={n} type="button" className={`page-btn${n === page ? ' active' : ''}`} aria-current={n === page ? 'page' : undefined} onClick={() => onChange(n)}>{n}</button>
        ))}
        <button type="button" className="page-btn" disabled={page >= totalPages} onClick={() => onChange(page + 1)} aria-label="Página siguiente">›</button>
      </nav>
    </div>
  );
}

// Utilidad: corta una lista en páginas. Devuelve { items, page, totalPages, desde, hasta }.
export function paginar(lista, page, tam) {
  const totalPages = Math.max(1, Math.ceil(lista.length / tam));
  const p = Math.min(Math.max(1, page), totalPages);
  const desde = lista.length ? (p - 1) * tam + 1 : 0;
  const hasta = Math.min(p * tam, lista.length);
  return { items: lista.slice((p - 1) * tam, p * tam), page: p, totalPages, desde, hasta };
}
