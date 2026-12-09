import { useState } from "react";
import { workspacesDemo } from "../data/workspacesDemo";
import { RoleOperations } from "./RoleOperations";
import { SportsMatches, SportsResultsManager } from "./Sports";
import { CoachReports, CoachTeams, PublicTournaments, SportsAdmin, SportsTeamsOverview } from "./SportsAdmin";
import { AcademicOverview } from "./AcademicOverview";
import { AdminOrders } from "./Orders";
import { Editorial } from "./Editorial";
import { AcademicAssignments } from "./AcademicAssignments";

export function RoleWorkspace({ rol, sesion }) {
  const datos = workspacesDemo[rol];
  const [seccion, setSeccion] = useState(Object.keys(datos)[0]);
  const [listas, setListas] = useState(datos);
  const [seleccion, setSeleccion] = useState(null);
  const [valor, setValor] = useState("");
  const [mensaje, setMensaje] = useState("");
  const cambiarSeccion = (nombre) => { setSeccion(nombre); setSeleccion(null); setMensaje(""); };
  const guardar = (event) => {
    event.preventDefault();
    const texto = valor.trim();
    if (!texto) { setMensaje("Escribe un valor válido."); return; }
    if (seccion === "Eventos" && rol === "coordinador" && !seleccion) setListas((actual) => ({ ...actual, Eventos: [...actual.Eventos, texto] }));
    else if (seleccion) setListas((actual) => ({ ...actual, [seccion]: actual[seccion].map((item, indice) => indice === seleccion.indice ? texto : item) }));
    setSeleccion(null); setValor(""); setMensaje("Cambio aplicado únicamente en esta vista demostrativa.");
  };
  const operativa = { profesor: ["Alumnos y calificaciones", "Asistencia y horarios"], entrenador: ["Plantilla", "Prácticas y asistencia"], coordinador: ["Eventos", "Inscripciones"], admin: ["Usuarios y roles", "Módulos"] };
  const mostrarOperaciones = operativa[rol]?.includes(seccion);
  const esDeporte = (rol === "entrenador" && ["Mis equipos", "Competencias", "Partidos y resultados", "Reportes de resultados"].includes(seccion)) || (rol === "coordinador" && ["Resultados deportivos", "Organización deportiva"].includes(seccion)) || (rol === "admin" && ["Equipos", "Administración deportiva"].includes(seccion));
  let contenidoDeportivo = null;
  if (seccion === "Equipos" && rol === "admin") contenidoDeportivo = <SportsTeamsOverview />;
  else if (seccion === "Mis equipos" && rol === "entrenador") contenidoDeportivo = <CoachTeams sesion={sesion} />;
  else if (seccion === "Competencias" && rol === "entrenador") contenidoDeportivo = <PublicTournaments entrenador sesion={sesion} />;
  else if (seccion === "Reportes de resultados") contenidoDeportivo = <CoachReports sesion={sesion} />;
  else if (seccion === "Partidos y resultados") contenidoDeportivo = <><h2>Partidos de mis equipos</h2><SportsMatches asignados sesion={sesion} /><h2 className="mt-4">Resultados de mis equipos</h2><SportsMatches modo="resultados" asignados sesion={sesion} /></>;
  else if (seccion === "Resultados deportivos") contenidoDeportivo = <SportsResultsManager sesion={sesion} />;
  else if (esDeporte) contenidoDeportivo = <SportsAdmin sesion={sesion} />;
  return <section className="authenticated-card"><p className="demo-feedback">Datos demostrativos; los cambios compartidos se pierden al recargar la página.</p><nav className="role-navigation" aria-label="Secciones de trabajo">{Object.keys(datos).map((nombre) => <button className={seccion === nombre ? "filter-button active" : "filter-button"} key={nombre} type="button" onClick={() => cambiarSeccion(nombre)}>{nombre}</button>)}</nav><div hidden={!mostrarOperaciones}><RoleOperations rol={rol} seccion={seccion} sesion={sesion} /></div>{rol === "profesor" && ["Mis grupos", "Mis materias"].includes(seccion) ? <AcademicOverview key={seccion} seccion={seccion} sesion={sesion} /> : rol === "admin" && seccion === "Asignaciones académicas" ? <AcademicAssignments sesion={sesion} /> : ((rol === "admin" && seccion === "Gestor editorial") || (["profesor", "entrenador", "coordinador"].includes(rol) && seccion === "Proponer noticias")) ? <Editorial sesion={sesion} /> : rol === "admin" && seccion === "Pedidos" ? <AdminOrders sesion={sesion} /> : esDeporte ? contenidoDeportivo : !mostrarOperaciones && <><h2>{seccion}</h2><div className="data-table">{listas[seccion].map((item, indice) => <button key={`${item}-${indice}`} type="button" onClick={() => { setSeleccion({ item, indice }); setValor(item); setMensaje(""); }}><strong>{item}</strong><span>Ver detalle</span></button>)}</div>{listas[seccion].length === 0 && <p>No hay registros demostrativos.</p>}{seleccion && <div className="detail-panel"><h2>Detalle</h2><p>{seleccion.item}</p><button className="secondary-button" type="button" onClick={() => { setSeleccion(null); setValor(""); }}>Cerrar detalle</button></div>}{seleccion && <form className="demo-form" onSubmit={guardar}><label htmlFor="valor-demo">Editar información demostrativa</label><input id="valor-demo" value={valor} onChange={(event) => setValor(event.target.value)} required maxLength={100} /><button className="nav-register-button">Aplicar cambio</button></form>}{mensaje && <p className="demo-feedback" role="status">{mensaje}</p>}</>}</section>;
}
