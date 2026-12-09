import { useState } from "react";
import { beneficiariosDemo, estudianteDemo, horasBecariasDemo, inscripcionesDemo, materiasDemo, panelesDemo } from "../data/authenticatedContent";
import { ROLES, etiquetaRol, navegacionPorRol, permisosPorRol } from "../data/authDemo";
import { DetailPanel, SectionHeader } from "./PublicComponents";
import { RoleWorkspace } from "./RoleWorkspace";
import { SharedStudent, SharedScholarships } from "./SharedStudent";
import { estudiantesDemo } from "../data/academicDemo";
import { StudentOrders } from "./Orders";
import { FavoriteTeams, RealCompetitions } from "./Sports";
import { useSportsConnection, useSportsTeams } from './SportsConnection';
import { RealProfile } from "./RealProfile";
import { RealAcademic } from "./RealAcademic";
import { RealScholarships } from './RealScholarships';
import { RealSportsDashboard } from './RealSportsDashboard';
import { RealOrders } from './RealOrders';
import { RealEvents } from './RealEvents';
import { RealActivitiesAdmin } from './RealActivitiesAdmin';

function DemoList({ items }) { return <div className="demo-list">{items.map((item) => <p key={item}>{item}</p>)}</div>; }
function StudentProfile({ sesion }) { const persona = estudiantesDemo.find((estudiante) => estudiante.id === sesion.estudianteId); if (!persona) return <section className="authenticated-card"><h2>{sesion.nombre || "Usuario de demostraciÃ³n"}</h2><p>{sesion.email}</p><p>Esta identidad aÃºn no tiene un perfil acadÃ©mico estudiantil asignado.</p></section>; return <section className="authenticated-card"><h2>{persona.nombre}</h2><p>{persona.correo}</p><div className="info-grid"><p><strong>Carrera</strong>{persona.carrera}</p><p><strong>Semestre</strong>{persona.semestre}</p><p><strong>MatrÃ­cula</strong>{persona.matricula}</p></div></section>; }
function AcademicPanel() { return <section className="authenticated-card"><h2>Materias, horario y calificaciones</h2><div className="data-table">{materiasDemo.map((materia) => <div key={materia.id}><strong>{materia.nombre}</strong><span>{materia.horario}</span><span>CalificaciÃ³n demo: {materia.calificacion}</span></div>)}</div><p className="demo-feedback">Historial acadÃ©mico demostrativo; no representa registros oficiales.</p></section>; }
function HoursPanel() { const total = horasBecariasDemo.reduce((totalHoras, item) => totalHoras + item.horas, 0); return <section className="authenticated-card"><h2>Mis horas becarias</h2><div className="data-table">{horasBecariasDemo.map((item) => <div key={item.semestre}><strong>{item.semestre}</strong><span>{item.horas} horas demostrativas</span></div>)}</div><p className="hours-total">Total acumulado: {total} horas</p><div className="hours-progress"><span style={{ width: `${Math.min(total * 2, 100)}%` }} /></div><p className="demo-feedback">Avance y horas mostrados Ãºnicamente como demostraciÃ³n.</p></section>; }
function StudentSection({ seccion, sesion }) { if (seccion === "academico") return <AcademicPanel />; if (seccion === "credencial") return <section className="authenticated-card"><h2>Credencial QR</h2><div className="qr-demo" aria-label="CÃ³digo QR demostrativo">CH<br />QR</div><p className="demo-feedback">Credencial QR demostrativa sin validaciÃ³n de acceso.</p></section>; if (seccion === "mis-eventos") return <section className="authenticated-card"><h2>Mis eventos e inscripciones</h2><DemoList items={inscripcionesDemo.map((item) => `${item.evento} Â· ${item.estado}`)} /></section>; if (seccion === "horas-becarias") return <HoursPanel />; return <StudentProfile sesion={sesion} />; }
function ScholarshipsPanel() { const [beneficiario, setBeneficiario] = useState(null); return <section className="authenticated-card"><h2>GestiÃ³n de becas</h2><p>Consulta demostrativa de beneficiarios, estados e historial de horas.</p><div className="data-table">{beneficiariosDemo.map((item) => <button type="button" key={item.id} onClick={() => setBeneficiario(item)}><strong>{item.nombre}</strong><span>{item.semestre} Â· {item.horas} horas</span><span>{item.estado}</span></button>)}</div><DetailPanel item={beneficiario} titulo={beneficiario?.nombre} onClose={() => setBeneficiario(null)}><p>Horas demostrativas registradas: {beneficiario?.horas}</p><p>Estado: {beneficiario?.estado}</p><button type="button" className="primary-button">Administrar horas (demo)</button><p className="demo-feedback">No se guardan cambios ni se modifica el historial real.</p></DetailPanel></section>; }
function RolePanel({ rol, sesion }) { const panel = panelesDemo[rol]; if (!panel) return <StudentProfile sesion={sesion} />; return <section className="authenticated-card"><h2>{panel.titulo}</h2><DemoList items={panel.items} /><p className="demo-feedback">Las acciones y datos son demostrativos, sin persistencia.</p></section>; }

function StudentSportsSection({ seccion, sesion }) {
  const connection = useSportsConnection();
  const sports = useSportsTeams();
  if (seccion === 'mis-equipos' && connection?.repository) return <RealCompetitions repository={connection.repository} role="estudiante" teams={sports.teams} />;
  return <StudentSection seccion={seccion} sesion={sesion} />;
}

export function AuthenticatedArea(props) {
  const navigation = navegacionPorRol[props.sesion.rol] || [];
  return <><nav className="role-navigation" aria-label="Herramientas del rol">{navigation.map((item) => <button type="button" key={item.id} className={props.seccionActiva === item.id ? 'filter-button active' : 'filter-button'} onClick={() => props.onNavigate(item.id)}>{item.etiqueta}</button>)}</nav><AuthenticatedContent {...props} /></>;
}

function AuthenticatedContent({ sesion, seccionActiva, realProfile, realAcademic, realNews, realSports, realShop, realAdmin, realActivities, realMap }) {
  const rol = sesion.rol; const permitidas = permisosPorRol[rol] || [];
  const seccion = permitidas.includes(seccionActiva) ? seccionActiva : "perfil";
  const sportsRepository = realSports;
  if (realActivities && rol === ROLES.ADMIN && (seccion === 'eventos' || seccion === 'Eventos')) return <section className="authenticated-area"><RealActivitiesAdmin repository={realActivities} /></section>;
  if (realSports && rol === ROLES.ESTUDIANTE && seccion === 'mis-eventos') return <RealEvents repository={realSports} user={sesion} />;
  if (realProfile && rol === ROLES.ESTUDIANTE && seccion === 'credencial') return <section className="authenticated-card"><h2>Credencial QR</h2><p>La credencial universitaria no estÃ¡ disponible. Los pases de eventos se consultan desde Mis eventos.</p></section>;
  if (realShop && rol === ROLES.ESTUDIANTE && seccion === 'pedidos') return <section className="authenticated-area"><RealOrders repository={realShop} /></section>;
  if (sportsRepository && ((rol === ROLES.ESTUDIANTE && ['mis-equipos', 'mis-favoritos'].includes(seccion)) || (rol === ROLES.COORDINADOR && seccion === 'gestion-eventos'))) return <section className="authenticated-area"><SectionHeader etiqueta="DEPORTES" titulo="GestiÃ³n deportiva" descripcion="Equipos, competencias, calendarios y resultados reales." /><RealSportsDashboard repository={sportsRepository} role={rol} user={sesion} /></section>;
  if (realProfile && realAcademic && rol === ROLES.ESTUDIANTE && seccion === 'horas-becarias') return <section className="authenticated-area"><SectionHeader etiqueta="MI CUENTA" titulo="Mis horas becarias" descripcion="Expediente real de becas." /><RealScholarships repository={realAcademic} role="estudiante" userId={sesion.id} /></section>;
  if (realProfile && realAcademic && rol === ROLES.BECARIO && seccion === 'gestion-becas') return <section className="authenticated-area"><SectionHeader etiqueta="BECAS" titulo="GestiÃ³n de becas" descripcion="Beneficiarios y horas registradas." /><RealScholarships repository={realAcademic} role="becario" userId={sesion.id} /></section>;
  if (realProfile && realAcademic && rol === ROLES.ADMIN && seccion === 'gestion-becas') return <section className="authenticated-area"><SectionHeader etiqueta="BECAS" titulo="AdministraciÃ³n de becas" descripcion="Seguimiento de beneficiarios y horas." /><RealScholarships repository={realAcademic} role="admin" userId={sesion.id} /></section>;
  if (rol === ROLES.ESTUDIANTE && seccion === 'mis-equipos' && realProfile) return <section className="authenticated-area"><SectionHeader etiqueta="MI CUENTA" titulo={`Hola, ${etiquetaRol(rol)}`} descripcion="Competencias deportivas de tu cuenta institucional." /><StudentSportsSection seccion={seccion} sesion={sesion} /></section>;
  const contenido = seccion === "perfil" && rol !== ROLES.ESTUDIANTE ? <section className="authenticated-card"><h2>Mi perfil</h2><p>{sesion.nombre || "Usuario de demostraciÃ³n"}</p><p>{sesion.email} Â· {etiquetaRol(rol)}</p><p>Identidad y permisos demostrativos.</p></section> : rol === ROLES.ESTUDIANTE ? (seccion === "pedidos" ? <StudentOrders sesion={sesion} /> : seccion === "mis-favoritos" ? <FavoriteTeams sesion={sesion} /> : ["academico", "mis-eventos", "horas-becarias", "mis-equipos"].includes(seccion) ? <SharedStudent seccion={seccion} estudianteId={sesion.estudianteId} /> : <StudentSection seccion={seccion} sesion={sesion} />) : rol === ROLES.BECARIO && seccion === "gestion-becas" ? <SharedScholarships /> : rol !== ROLES.BECARIO ? <RoleWorkspace key={rol} rol={rol} sesion={sesion} realAcademic={realAcademic} realNews={realNews} realShop={realShop} realAdmin={realAdmin} realActivities={realActivities} realMap={realMap} /> : <RolePanel rol={rol} sesion={sesion} />;
  return <section className="authenticated-area"><SectionHeader etiqueta={realProfile ? "MI CUENTA" : "PANEL DEMOSTRATIVO"} titulo={`Hola, ${etiquetaRol(rol)}`} descripcion={realProfile ? "Tu identidad proviene de tu cuenta institucional." : "Vista preparada para la futura conexiÃ³n con autenticaciÃ³n, permisos y mÃ³dulos institucionales."} />{realProfile && seccion === "perfil" ? <RealProfile key={sesion.id} user={sesion} profileRepository={realProfile} /> : realAcademic && rol === ROLES.ESTUDIANTE && seccion === "academico" ? <RealAcademic key={sesion.id} repository={realAcademic} /> : <>{realProfile && (rol === ROLES.ESTUDIANTE || rol === ROLES.BECARIO) && <p className="demo-feedback">Esta secciÃ³n utiliza datos de demostraciÃ³n y no estÃ¡ conectada al backend.</p>}{contenido}</>}</section>;
}
