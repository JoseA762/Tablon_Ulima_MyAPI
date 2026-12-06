// HU-3 · «Aviso cuando un favorito se marca como vendido».
// Se monta una vez en toda la app (export Global en routes.jsx) y avisa una sola vez por favorito.
import { useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useAvisos, useFavoritos } from '../../../hooks/useData';
import { marcarAvisados } from '../../../services/favoritosService';

export default function AvisoVendidoNotifier() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const favoritos = useFavoritos(user?.id);
  const avisos = useAvisos();

  useEffect(() => {
    if (!user || user.rol !== 'USUARIO') return;
    const vendidos = favoritos
      .filter(f => !f.avisadoVendido)
      .map(f => avisos.find(a => a.id === f.avisoId))
      .filter(a => a && a.estado === 'vendido');
    if (!vendidos.length) return;
    vendidos.forEach(a => showToast(`«${a.titulo}», que guardaste en favoritos, ya se vendió.`, 'info', { titulo: 'Favorito vendido.' }));
    marcarAvisados(user.id, vendidos.map(a => a.id));
  }, [user, favoritos, avisos, showToast]);

  return null;
}
