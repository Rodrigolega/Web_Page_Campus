import { EventsPage, HomePage, NewsPage, TeamsPage } from "./PublicPages";
import { ShopPage } from "./Shop";
import { SectionHeader } from "./PublicComponents";

function RegistroDemo() {
  return <section className="content-panel"><SectionHeader titulo="Crear una cuenta" descripcion="Formulario de registro pendiente de integración con autenticación." /><div className="demo-message"><h2>Registro demostrativo</h2><p>Esta vista prepara el acceso al registro; todavía no crea cuentas ni envía datos a un servidor.</p></div></section>;
}

function PerfilDemo({ sesion }) {
  return <section className="content-panel"><SectionHeader titulo="Mi perfil" descripcion="Resumen de la cuenta activa en esta demostración." /><div className="demo-message"><h2>{sesion?.email || "Usuario Campus Hub"}</h2><p>La información de perfil, permisos y recursos personalizados se conectará en una etapa posterior.</p></div></section>;
}

export function MainContent({ seccionActiva, onNavigate, sesion }) {
  if (seccionActiva === "noticias") return <NewsPage />;
  if (seccionActiva === "equipos" || seccionActiva === "deportes") return <TeamsPage sesion={sesion} />;
  if (seccionActiva === "tienda") return <ShopPage sesion={sesion} onNavigate={onNavigate} />;
  if (seccionActiva === "eventos") return <EventsPage sesion={sesion} onNavigate={onNavigate} />;
  if (seccionActiva === "registro") return <RegistroDemo />;
  if (seccionActiva === "perfil") return <PerfilDemo sesion={sesion} />;
  return <HomePage onNavigate={onNavigate} sesion={sesion} />;
}
