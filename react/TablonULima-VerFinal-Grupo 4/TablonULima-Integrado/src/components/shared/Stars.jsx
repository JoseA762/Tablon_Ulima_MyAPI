// Estrellas de reputación: ★★★★☆ con texto accesible.
export default function Stars({ value, className = '' }) {
  const n = Math.round(Number(value) || 0);
  return (
    <span className={`stars ${className}`.trim()} role="img" aria-label={`${n} de 5 estrellas`}>
      {'★'.repeat(n)}<span className="stars-off">{'★'.repeat(5 - n)}</span>
    </span>
  );
}
