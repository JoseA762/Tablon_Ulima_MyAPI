// Etiqueta de estado: siempre texto y color (nunca solo color).
//   <StatusBadge tipo="aviso" estado="publicado" />  ·  <StatusBadge tone="ok">Entregado</StatusBadge>
import { ESTADOS_ACUERDO, ESTADOS_AVISO, ESTADOS_OFERTA } from '../../utils/constants';

const MAPAS = { aviso: ESTADOS_AVISO, oferta: ESTADOS_OFERTA, acuerdo: ESTADOS_ACUERDO };

export default function StatusBadge({ tipo, estado, tone, children, className = '' }) {
  const def = tipo ? MAPAS[tipo]?.[estado] : null;
  const t = tone || def?.tone || 'neutral';
  return <span className={`badge badge-${t} ${className}`.trim()}>{children || def?.label || estado}</span>;
}
