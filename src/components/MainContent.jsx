import { EventsPage, HomePage, NewsPage, RealHomePage, RealNewsPage, TeamsPage } from "./PublicPages";
import { ShopPage } from "./Shop";
import { SectionHeader } from "./PublicComponents";
import { useEffect, useState } from "react";
function RealActivitiesPublic({ repository }) { const [items,setItems]=useState(null); const [error,setError]=useState(''); useEffect(()=>{let live=true;repository.publicActivities().then(x=>live&&setItems(x)).catch(e=>live&&setError(e.message));return()=>{live=false}},[repository]); return <section className="content-panel"><SectionHeader titulo="Eventos" descripcion="Actividades publicadas del campus." />{error&&<p role="alert">{error}</p>}{!items&&!error&&<p role="status">Cargando actividades…</p>}{items&&items.length===0&&<p>No hay actividades publicadas.</p>}{items?.map(item=><article className="demo-form" key={item.id}><h3>{item.titulo}</h3><p>{item.descripcion}</p><p>{item.categoria} · {item.fechaInicio} – {item.fechaFin}</p><p>{item.otorgaHorasBecarias?`${item.horasBecarias} horas becarias`:'No otorga horas becarias'}</p></article>)}</section>; }

function RegistroDemo() {
  return <section className="content-panel"><SectionHeader titulo="Crear una cuenta" descripcion="Formulario de registro pendiente de integración con autenticación." /><div className="demo-message"><h2>Registro demostrativo</h2><p>Esta vista prepara el acceso al registro; todavía no crea cuentas ni envía datos a un servidor.</p></div></section>;
}

function PerfilDemo({ sesion }) {
  return <section className="content-panel"><SectionHeader titulo="Mi perfil" descripcion="Resumen de la cuenta activa en esta demostración." /><div className="demo-message"><h2>{sesion?.email || "Usuario Campus Hub"}</h2><p>La información de perfil, permisos y recursos personalizados se conectará en una etapa posterior.</p></div></section>;
}

export function MainContent({ seccionActiva, onNavigate, sesion, realNews, realSports, realActivities }) {
  if (seccionActiva === "noticias") return realNews ? <RealNewsPage repository={realNews} /> : <NewsPage />;
  if (seccionActiva === "equipos" || seccionActiva === "deportes") return <TeamsPage sesion={sesion} repository={realSports} />;
  if (seccionActiva === "tienda") return <ShopPage sesion={sesion} onNavigate={onNavigate} />;
  if (seccionActiva === "eventos") return realActivities ? <RealActivitiesPublic repository={realActivities} /> : <EventsPage sesion={sesion} onNavigate={onNavigate} />;
  if (seccionActiva === "registro") return <RegistroDemo />;
  if (seccionActiva === "perfil") return <PerfilDemo sesion={sesion} />;
  return realNews ? <RealHomePage onNavigate={onNavigate} repository={realNews} activitiesRepository={realActivities} /> : <HomePage onNavigate={onNavigate} sesion={sesion} />;
}
