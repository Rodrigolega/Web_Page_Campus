import { useState } from "react";
import { useDemo } from "../data/DemoContext";
import { cambiarInscripcion, registrarHoras, validarHoras, rechazarHoras, actividadesBecarias } from "../data/opportunitiesDemo";
import { MatchList } from "./Sports";
import { equiposEstudiante, partidosEquipo, partidoPublico, torneosEquipo, torneoPublico } from "../data/sportsAdmin";
import { eventoPublicoVigente } from "../data/eventTime";

export function SharedStudent({ seccion, estudianteId }) {
  const { estudiantes, grupos, materias, calificaciones, sesiones, asistencias, horas, eventos, setEventos, ahora, equipos, asistenciasDeportivas, partidos, resultados, torneos, participaciones } = useDemo();
  const [mensaje, setMensaje] = useState("");
  const estudiante = estudiantes.find((e) => e.id === estudianteId);
  if (!estudiante) return <p>No se encontró el perfil de estudiante de demostración.</p>;
  if (seccion === "mis-equipos") {
    const propios = equiposEstudiante(equipos, estudianteId);
    const historial = asistenciasDeportivas.filter((a) => a.estudianteId === estudianteId);
    return <section className="authenticated-card"><h2>Mis equipos deportivos</h2>{propios.length ? propios.map((e) => <article key={e.id} className="demo-message mb-3"><p><strong>{e.nombre}</strong> · {e.disciplina} · {e.categoria} · {e.temporada}</p><p>Torneos publicados: {torneosEquipo(torneos.filter((t) => torneoPublico(t, ahora)), participaciones, e.id).map((t) => t.nombre).join(", ") || "Ninguno"}</p><h4>Partidos publicados</h4><MatchList partidos={partidosEquipo(partidos, e.id).filter((p) => partidoPublico(p, equipos, torneos))} equipos={equipos} resultados={resultados} /></article>) : <p>No perteneces a ningún equipo.</p>}<h3>Historial de prácticas</h3>{historial.length ? historial.map((a) => <p key={a.id}>{a.fecha} · {equipos.find((e) => e.id === a.equipoId)?.nombre} · {a.practica} · {a.estado}</p>) : <p>Sin asistencia deportiva registrada.</p>}<p>Datos demostrativos en memoria.</p></section>;
  }
  if (seccion === "academico") {
    const registros = asistencias.filter((a) => a.estudianteId === estudianteId);
    return <section className="authenticated-card"><h2>Materias y calificaciones demostrativas</h2>{grupos.filter((g) => g.estudianteIds.includes(estudianteId)).map((g) => { const materia = materias.find((m) => m.id === g.materiaId); const nota = calificaciones.find((c) => c.estudianteId === estudianteId && c.grupoId === g.id && c.materiaId === g.materiaId); return <p key={g.id}>{g.nombre} · {materia?.nombre} · {materia?.horario} · Calificación: {nota?.valor ?? "Sin registrar"}</p>; })}<h2>Historial de asistencia</h2>{registros.length ? registros.map((a) => { const sesion = sesiones.find((s) => s.id === a.sesionId); return <p key={a.sesionId}>{sesion?.fecha} · {materias.find((m) => m.id === sesion?.materiaId)?.nombre} · {a.estado}</p>; }) : <p>Sin asistencias registradas.</p>}{["Presente", "Falta", "Retardo", "Justificante"].map((estado) => <span key={estado} className="category-pill me-2">{estado}: {registros.filter((a) => a.estado === estado).length}</span>)}</section>;
  }
  if (seccion === "horas-becarias") { const propios = horas.filter((h) => h.estudianteId === estudianteId); const validadas = propios.filter((h) => !h.estado || h.estado === "validada"); return <section className="authenticated-card"><h2>Mis horas becarias demostrativas</h2>{propios.length ? propios.map((h) => <p key={h.id}>{h.semestre}: {h.horas} horas · {h.estado || "validada (histórico demo)"} · {eventos.find((e) => e.id === h.eventoId)?.nombre || "Registro histórico"}</p>) : <p>Sin horas registradas.</p>}<h3>Acumulado por semestre</h3>{[...new Set(validadas.map((h) => h.semestre))].map((semestre) => <p key={semestre}>{semestre}: {validadas.filter((h) => h.semestre === semestre).reduce((sum, h) => sum + h.horas, 0)} horas validadas</p>)}<strong>Total validado: {validadas.reduce((sum, h) => sum + h.horas, 0)} horas</strong><p>Pendientes: {propios.filter((h) => h.estado === "pendiente").reduce((sum, h) => sum + h.horas, 0)} horas</p><h3>Oportunidades con horas</h3>{eventos.filter((e) => e.horasOfrecidas > 0 && eventoPublicoVigente(e, ahora)).map((e) => <p key={e.id}>{e.nombre} · {e.horasOfrecidas} horas · {e.condicionesHoras}</p>)}</section>; }
  function inscribir(evento) { setEventos((prev) => cambiarInscripcion(prev, evento.id, estudiante)); setMensaje("Inscripción actualizada en memoria demostrativa."); }
  return <section className="authenticated-card"><h2>Eventos e inscripciones demostrativas</h2>{eventos.filter((e) => eventoPublicoVigente(e, ahora) || e.asistentes.some((a) => a.estudianteId === estudianteId)).map((e) => { const inscripcion = e.asistentes.find((a) => a.estudianteId === estudianteId); return <div className="demo-form" key={e.id}><strong>{e.nombre}</strong><span>{e.fecha} · {inscripcion?.estado || "Sin inscripción"}</span><button className="secondary-button" type="button" disabled={!eventoPublicoVigente(e, ahora)} onClick={() => inscribir(e)}>{inscripcion && inscripcion.estado !== "Cancelada" ? "Cancelar inscripción" : "Inscribirse"}</button></div>; })}{mensaje && <p className="demo-feedback" role="status">{mensaje}</p>}</section>;
}
export function SharedScholarships() {
  const { estudiantes, horas, setHoras, eventos, setEventos } = useDemo();
  const [estudianteId, setEstudianteId] = useState("");
  const [eventoId, setEventoId] = useState("");
  const [semestre, setSemestre] = useState("Semestre 1");
  const [cantidad, setCantidad] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [historialEstudiante, setHistorialEstudiante] = useState(""); const [historialEvento, setHistorialEvento] = useState(""); const [historialSemestre, setHistorialSemestre] = useState("");
  const actividades = actividadesBecarias(eventos);
  const evento = actividades.find((e) => e.id === eventoId);
  const participantes = evento?.asistentes || [];
  const seleccionado = participantes.find((a) => a.estudianteId === estudianteId && a.estado !== "Cancelada");
  const historial = horas.filter((h) => (!historialEstudiante || h.estudianteId === historialEstudiante) && (!historialEvento || h.eventoId === historialEvento) && (!historialSemestre || h.semestre === historialSemestre));
  function registrar(e) {
    e.preventDefault();
    try { setHoras(registrarHoras(horas, eventos, { id: `hora-${Date.now()}-${Math.random().toString(36).slice(2)}`, estudianteId, eventoId, semestre, cantidad: Number(cantidad), responsableId: "becario-demo" })); setCantidad(""); setMensaje("Horas pendientes registradas en memoria demostrativa."); }
    catch (error) { setMensaje(error.message); }
  }
  function decidir(id, aceptar) {
    try { setHoras(aceptar ? validarHoras(horas, eventos, id) : rechazarHoras(horas, id)); setMensaje(aceptar ? "Horas validadas en memoria demostrativa." : "Horas rechazadas en memoria demostrativa."); }
    catch (error) { setMensaje(error.message); }
  }
  function asistencia(participante, valor) {
    setEventos((prev) => prev.map((item) => item.id !== eventoId ? item : { ...item, asistentes: item.asistentes.map((a) => a.id === participante.id && a.estado !== "Cancelada" ? { ...a, asistio: valor } : a) }));
    setMensaje("Asistencia actualizada en memoria demostrativa.");
  }
  return <section className="authenticated-card"><h2>Gestión de becas</h2><p>Actividades y horas demostrativas compartidas durante esta sesión.</p>
    <label>Actividad elegible <select className="form-select" value={eventoId} onChange={(e) => { setEventoId(e.target.value); setEstudianteId(""); setMensaje(""); }}><option value="">Todas las actividades</option>{actividades.map((e) => <option key={e.id} value={e.id}>{e.nombre} · {e.horasOfrecidas} horas</option>)}</select></label>
    {!actividades.length && <p>No hay actividades elegibles.</p>}
    {evento && <><h3>Estudiantes inscritos · {evento.nombre}</h3>{participantes.length ? participantes.map((a) => <div className="demo-form" key={a.id}><strong>{estudiantes.find((e) => e.id === a.estudianteId)?.nombre || a.nombre}</strong><span>Inscripción: {a.estado} · Asistencia: {a.asistio ? "Confirmada" : "Sin confirmar"}</span><label><input type="checkbox" checked={Boolean(a.asistio)} disabled={a.estado === "Cancelada"} onChange={(e) => asistencia(a, e.target.checked)} /> Confirmar asistencia</label><button type="button" className="secondary-button" disabled={a.estado === "Cancelada" || !a.asistio} onClick={() => { setEstudianteId(a.estudianteId); setMensaje(""); }}>Seleccionar participación</button></div>) : <p>Sin estudiantes inscritos.</p>}</>}
    <form className="demo-form" onSubmit={registrar}><h3>Registrar horas</h3><p>Selecciona una actividad y una participación con asistencia confirmada.</p><label>Estudiante <select required value={estudianteId} onChange={(e) => setEstudianteId(e.target.value)}><option value="">Selecciona una participación</option>{participantes.filter((a) => a.estado !== "Cancelada" && a.asistio).map((a) => <option key={a.id} value={a.estudianteId}>{estudiantes.find((e) => e.id === a.estudianteId)?.nombre || a.nombre}</option>)}</select></label><label>Semestre <input required value={semestre} onChange={(e) => setSemestre(e.target.value)} /></label><label>Horas <input type="number" min="0.1" max={evento?.horasOfrecidas || undefined} step="0.1" required value={cantidad} onChange={(e) => setCantidad(e.target.value)} /></label><button className="secondary-button" disabled={!evento || !seleccionado?.asistio}>Registrar horas pendientes</button></form>
    <h3>Historial de horas</h3><div className="filter-row"><label>Estudiante<select value={historialEstudiante} onChange={(e) => setHistorialEstudiante(e.target.value)}><option value="">Todos</option>{estudiantes.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}</select></label><label>Actividad<select value={historialEvento} onChange={(e) => setHistorialEvento(e.target.value)}><option value="">Todas</option>{eventos.filter((e) => horas.some((h) => h.eventoId === e.id)).map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}</select></label><label>Semestre<select value={historialSemestre} onChange={(e) => setHistorialSemestre(e.target.value)}><option value="">Todos</option>{[...new Set(horas.map((h) => h.semestre))].map((sem) => <option key={sem} value={sem}>{sem}</option>)}</select></label></div>{historial.length ? historial.map((h) => <div className="demo-form" key={h.id}><span>{estudiantes.find((e) => e.id === h.estudianteId)?.nombre || h.estudianteId} · {eventos.find((e) => e.id === h.eventoId)?.nombre || "Histórico"} · {h.semestre} · {h.horas} horas · {h.estado || "validada"}</span>{h.estado === "pendiente" && <><button type="button" className="secondary-button" onClick={() => decidir(h.id, true)}>Validar horas</button><button type="button" className="secondary-button" onClick={() => decidir(h.id, false)}>Rechazar horas</button></>}</div>) : <p>Sin registros para esta selección.</p>}
    <p>Total validado en la selección: {historial.filter((h) => !h.estado || h.estado === "validada").reduce((s, h) => s + h.horas, 0)} horas</p>{mensaje && <p role="status">{mensaje}</p>}
  </section>;
}
