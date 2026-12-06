// Ruta de navegación: «Catálogo › Libros de texto › Cálculo I»
import { Link } from 'react-router-dom';

export default function Breadcrumb({ items }) {
  return (
    <nav className="breadcrumb" aria-label="Ruta de navegación">
      {items.filter(Boolean).map((it, i, arr) => (
        <span key={`${it.label}-${i}`}>
          {it.to && i < arr.length - 1 ? <Link to={it.to}>{it.label}</Link> : <span aria-current={i === arr.length - 1 ? 'page' : undefined}>{it.label}</span>}
          {i < arr.length - 1 && <span className="breadcrumb-sep" aria-hidden="true"> › </span>}
        </span>
      ))}
    </nav>
  );
}
