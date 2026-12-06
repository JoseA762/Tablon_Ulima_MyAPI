// 2.5 Carga de fotografías de un aviso existente.
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useDialog } from '../../../context/DialogContext';
import { useAviso } from '../../../hooks/useData';
import { guardarFotos } from '../../../services/avisosService';
import { AVISO, RUTAS } from '../../../utils/constants';
import { Breadcrumb, EmptyState } from '../../../components/shared';
import PhotoManager from '../components/PhotoManager';
import '../publicaciones.css';

export default function FotografiasPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { confirm } = useDialog();
  const navigate = useNavigate();
  const aviso = useAviso(id);
  const [fotos, setFotos] = useState(() => aviso?.fotos || []);
  const [subiendo, setSubiendo] = useState(false);

  if (!aviso || aviso.vendedorId !== user.id || ['vendido', 'reservado'].includes(aviso.estado)) {
    return (
      <div className="wrap">
        <EmptyState icon="fa-regular fa-image" title="No puedes cambiar las fotografías de este aviso"
          text="El aviso no existe, no es tuyo o ya tiene un acuerdo de entrega.">
          <Link className="btn btn-primary" to={RUTAS.misPublicaciones}>Volver a mis publicaciones</Link>
        </EmptyState>
      </div>
    );
  }

  const cambiado = fotos.join('|') !== (aviso.fotos || []).join('|');

  const guardar = () => {
    if (subiendo) return showToast('Espera a que terminen de subir las fotografías.', 'info');
    try {
      guardarFotos(aviso.id, user.id, fotos);
      showToast(`Éxito. Se guardaron ${fotos.length} fotografía${fotos.length === 1 ? '' : 's'}. La primera será la portada del aviso.`);
      navigate(RUTAS.editarAviso(aviso.id));
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const cancelar = async () => {
    if (cambiado && !(await confirm({ title: 'Descartar cambios', message: 'Las fotografías nuevas o el nuevo orden no se guardarán.', confirmLabel: 'Descartar', tone: 'danger' }))) return;
    navigate(RUTAS.editarAviso(aviso.id));
  };

  return (
    <div className="wrap pub">
      <Breadcrumb items={[
        { label: 'Mis publicaciones', to: RUTAS.misPublicaciones },
        { label: 'Editar aviso', to: RUTAS.editarAviso(aviso.id) },
        { label: 'Fotografías' }
      ]} />
      <div className="page-header pub-fotos-head">
        <div>
          <h1>Fotografías del aviso</h1>
          <p className="sub">Máximo {AVISO.fotosMax} imágenes, JPG o PNG de hasta 5 MB cada una. La primera será la portada.</p>
          <p className="hint">«{aviso.titulo}»</p>
        </div>
      </div>
      <div className="panel">
        <PhotoManager variante="completa" fotos={fotos} onChange={setFotos} onPendientes={setSubiendo} />
      </div>
      <div className="form-actions pub-fotos-acciones">
        <button type="button" className="btn btn-secondary" onClick={cancelar}>Cancelar</button>
        <button type="button" className="btn btn-primary" disabled={subiendo || !cambiado} onClick={guardar}>Guardar fotografías</button>
      </div>
    </div>
  );
}
