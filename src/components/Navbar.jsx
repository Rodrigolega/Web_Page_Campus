const NAVEGACION_PUBLICA = [
  { id: "inicio", etiqueta: "Inicio" },
  { id: "noticias", etiqueta: "Noticias" },
  { id: "deportes", etiqueta: "Deportes" },
  { id: "tienda", etiqueta: "Tienda" },
  { id: "eventos", etiqueta: "Eventos" },
];

export function Navbar({ seccionActiva, onNavigate, sesion, onLogout }) {
  return (
    <header className="topbar">
      <button className="brand" type="button" onClick={() => onNavigate("inicio")} aria-label="Ir al inicio de Campus Hub">
        <span className="brand-mark" aria-hidden="true">CH</span>
        <span><strong>Campus Hub</strong><small>Vida universitaria</small></span>
      </button>
      <nav className="topbar-nav" aria-label="Navegación principal">
        {NAVEGACION_PUBLICA.map(({ id, etiqueta }) => <button key={id} className={seccionActiva === id ? "topbar-link active" : "topbar-link"} aria-current={seccionActiva === id ? "page" : undefined} type="button" onClick={() => onNavigate(id)}>{etiqueta}</button>)}
      </nav>
      <div className="session-actions">
        {sesion ? <><button className={seccionActiva === "perfil" ? "profile-link active" : "profile-link"} type="button" onClick={() => onNavigate("perfil")}>Mi perfil</button><button className="logout-button" type="button" onClick={onLogout}>Cerrar sesión</button></> : <><button className="secondary-button" type="button" onClick={() => onNavigate("login")}>Iniciar sesión</button><button className="nav-register-button" type="button" onClick={() => onNavigate("registro")}>Registrarse</button></>}
      </div>
    </header>
  );
}
