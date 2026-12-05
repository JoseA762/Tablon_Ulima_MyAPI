// Estado vacío compartido (sistema de diseño): ícono, título, texto explicativo y un botón de acción.
export default function EmptyState({ icon = 'fa-regular fa-folder-open', title, text, children, compact = false }) {
  return (
    <div className={`empty-state${compact ? ' empty-state-compact' : ''}`}>
      <div className="empty-state-icon" aria-hidden="true"><i className={icon} /></div>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {children && <div className="empty-state-actions">{children}</div>}
    </div>
  );
}
