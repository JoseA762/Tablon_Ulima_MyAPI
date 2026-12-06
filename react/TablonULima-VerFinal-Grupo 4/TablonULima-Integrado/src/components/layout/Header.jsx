// Barra superior y barra de navegación compartidas (sistema de diseño · rol en insignia, pestaña activa subrayada).
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { HOME_BY_ROLE, RUTAS, TABS } from '../../utils/constants';
import { nombreCorto } from '../../utils/format';
import UserAvatar from '../shared/UserAvatar';

function tabActiva(tab, pathname) {
  const rutas = [tab.to, ...(tab.also || [])];
  return rutas.some(r => pathname === r || pathname.startsWith(r + '/'));
}

function MenuUsuario({ user, onSalir }) {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!abierto) return undefined;
    const fuera = e => { if (!ref.current?.contains(e.target)) setAbierto(false); };
    const esc = e => { if (e.key === 'Escape') setAbierto(false); };
    document.addEventListener('mousedown', fuera);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', fuera); document.removeEventListener('keydown', esc); };
  }, [abierto]);

  return (
    <div className="user-menu" ref={ref}>
      <button type="button" className="user-chip" aria-haspopup="menu" aria-expanded={abierto} onClick={() => setAbierto(a => !a)}>
        <UserAvatar user={user} size="sm" />
        <span>{nombreCorto(user)}</span>
        <span aria-hidden="true">▾</span>
      </button>
      {abierto && (
        <div className="user-menu-list" role="menu">
          <Link role="menuitem" to={RUTAS.miCuenta} onClick={() => setAbierto(false)}>Mi cuenta</Link>
          {user.rol === 'USUARIO' && <Link role="menuitem" to={RUTAS.perfil(user.id)} onClick={() => setAbierto(false)}>Mi perfil público</Link>}
          <button type="button" role="menuitem" onClick={() => { setAbierto(false); onSalir(); }}>Cerrar sesión</button>
        </div>
      )}
    </div>
  );
}

export default function Header() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const role = user ? user.rol : 'VISITANTE';
  const enCatalogo = pathname === RUTAS.catalogo || pathname.startsWith(RUTAS.catalogo + '/');
  const [texto, setTexto] = useState(params.get('q') || '');

  // El buscador muestra la búsqueda vigente del catálogo (?q=).
  useEffect(() => {
    if (pathname === RUTAS.catalogo) setTexto(params.get('q') || '');
  }, [pathname, params]);

  const buscar = e => {
    e.preventDefault();
    const q = texto.trim();
    navigate(q ? `${RUTAS.catalogo}?q=${encodeURIComponent(q)}` : RUTAS.catalogo);
  };

  const salir = () => {
    navigate(RUTAS.inicio);
    logout();
    showToast('Cerraste sesión.', 'info');
  };

  const mostrarBuscador = user?.rol === 'USUARIO' || (!user && enCatalogo);

  return (
    <header className="topbar">
      <div className="topbar-main">
        <Link className="brand" to={user ? HOME_BY_ROLE[user.rol] : RUTAS.inicio}>
          <img className="brand-logo" src="/img/logo-tablon.svg" alt="" />
          <span>Tablón ULima</span>
        </Link>

        {user?.rol === 'ADMINISTRADOR' && <span className="admin-tag">PANEL DE ADMINISTRACIÓN</span>}

        {mostrarBuscador && (
          <form className="nav-search" role="search" onSubmit={buscar}>
            <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
            <input type="search" aria-label="Buscar avisos" value={texto} onChange={e => setTexto(e.target.value)} placeholder="Buscar libros, calculadoras, apuntes…" />
          </form>
        )}

        {!user && (
          <nav className="nav-links" aria-label="Navegación pública">
            <Link to={RUTAS.catalogo}>Catálogo</Link>
            <Link to={`${RUTAS.inicio}#como-funciona`}>Cómo funciona</Link>
            {!enCatalogo && <a href="mailto:tablon@ulima.edu.pe?subject=Normas%20del%20tabl%C3%B3n">Normas del tablón</a>}
            {!enCatalogo && <a href="mailto:tablon@ulima.edu.pe?subject=Ayuda">Ayuda</a>}
          </nav>
        )}

        <div className="nav-right">
          {user?.rol === 'USUARIO' && <Link className="btn btn-primary btn-publicar" to={RUTAS.publicar}>Publicar aviso</Link>}
          <span className={`role-badge role-${role.toLowerCase()}`}>{role}</span>
          {user ? (
            <MenuUsuario user={user} onSalir={salir} />
          ) : (
            <div className="nav-auth">
              {pathname !== RUTAS.login && <Link className="btn btn-ghost" to={RUTAS.login}>Ingresar</Link>}
              {pathname !== RUTAS.registro && <Link className="btn btn-primary" to={RUTAS.registro}>Crear cuenta</Link>}
            </div>
          )}
        </div>
      </div>

      {user && (
        <nav className={`tabs${user.rol === 'ADMINISTRADOR' ? ' admin' : ''}`} aria-label="Secciones">
          {TABS[user.rol].map(tab => (tab.to ? (
            <NavLink key={tab.label} to={tab.to} className={() => (tabActiva(tab, pathname) ? 'active' : '')}>{tab.label}</NavLink>
          ) : (
            <button key={tab.label} type="button" className="tab-disabled" onClick={() => showToast('Esta vista pertenece a la HU-7 (fuera del alcance de esta entrega).', 'info')}>
              {tab.label}
            </button>
          )))}
        </nav>
      )}
    </header>
  );
}
