// Favoritos del usuario en sesión (persisten en el navegador por usuario).
import { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useFavoritos as useFavoritosData } from '../../../hooks/useData';
import { alternar } from '../../../services/favoritosService';
import { RUTAS } from '../../../utils/constants';

export function useFavoritosUsuario() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const favoritos = useFavoritosData(user?.id);
  const ids = useMemo(() => new Set(favoritos.map(f => f.avisoId)), [favoritos]);

  const toggle = aviso => {
    if (!user) {
      navigate(RUTAS.login, { state: { from: location.pathname + location.search, needLogin: true } });
      return;
    }
    if (aviso.vendedorId === user.id) {
      showToast('No puedes guardar tus propios avisos en favoritos.', 'info');
      return;
    }
    const guardado = alternar(user.id, aviso.id);
    showToast(guardado ? 'Guardado en favoritos.' : 'Se quitó de favoritos.', guardado ? 'success' : 'info');
  };

  return { favoritos, esFavorito: id => ids.has(id), toggle, puedeGuardar: user?.rol === 'USUARIO' };
}
