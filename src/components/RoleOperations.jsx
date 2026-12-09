import { useSportsTeams } from "./SportsConnection";
import { useSportsRoster } from "./useSportsRoster";
import { academicErrorMessage } from "../services/academicAdminForms.js";
import { esEntrenadorEquipo } from "../data/sportsAdmin";
import { useEffect, useState } from "react";
import { modulosIniciales } from "../data/roleOperationsDemo";
import { useDemo } from "../data/DemoContext";
import { rolesDemo } from "../data/authDemo";
import { gruposDeProfesor, guardarCalificacion, registrarAsistencia } from "../data/academicDemo";
import { guardarEvento } from "../data/opportunitiesDemo";
import { estadoTemporal, fechaLocalCampus, rangoEvento } from "../data/eventTime";
import { useTeacherAcademic } from "./useTeacherAcademic";

const aviso = "Cambio aplicado en esta demostración. No se guardó en el servidor.";
function Feedback({ mensaje }) { return mensaje ? <p className="demo-feedback" role="status">{mensaje}</p> : null; }
function Selector({ etiqueta, valor, opciones, onChange }) { return <label>{etiqueta} <select className="form-select" value={valor} onChange={(e) => onChange(e.target.value)}>{opciones.map((o) => <option key={o.id} value={o.id}>{o.nombre}</option>)}</select></label>; }

function ProfesorReal({ seccion, repository }) {
  const real = useTeacherAcademic(repository);
  const [fecha, setFecha] = useState("");
  const calificaciones = seccion === "Alumnos y calificaciones";
  const grupo = real.catalog?.asignaciones.find((g) => g.id === real.groupId);
  const materia = real.catalog?.materias.find((m) => m.id === grupo?.materiaId);
  if (!real.catalog && !real.error) return <p role="status">Cargando grupos…</p>;
  return <><h2>{seccion}</h2>{real.error && <p role="alert">{real.error}</p>}{real.message && <p role="status">{real.message}</p>}{real.catalog && !real.catalog.asignaciones.length && <p>No hay grupos o materias asignados.</p>}{real.catalog?.asignaciones.length > 0 && <><label>Grupo <select className="form-select" value={real.groupId} onChange={(e) => real.select(e.target.value)}><option value="">Selecciona un grupo</option>{real.catalog.asignaciones.map((g) => <option key={g.id} value={g.id}>{g.grupo}</option>)}</select></label>{grupo && <p>Materia asignada: {materia?.nombre ?? "No disponible"}</p>}{!calificaciones && <label>Fecha de clase <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} /></label>}{real.groupId && !real.roster && !real.error && <p role="status">Cargando alumnos…</p>}{real.roster && !real.roster.rows.length && <p>No hay alumnos en este grupo.</p>}{real.roster?.rows.map((alumno) => {
    const sesion = real.roster.sesiones.find((s) => s.fecha === fecha);
    const asistencia = alumno.asistencias.find((a) => a.sesionId === sesion?.id);
    return <form className="demo-form" key={`${real.groupId}-${alumno.id}-${fecha}`} onSubmit={(e) => { e.preventDefault(); const fields = new FormData(e.currentTarget); if (calificaciones) { const valor = Number(fields.get("nota")); if (!Number.isFinite(valor) || valor < 0 || valor > 10) return; real.save(() => repository.saveGrade({ inscripcionId: alumno.id, valor })); } else { if (!fecha) return; real.save(() => repository.saveAttendance({ asignacionMateriaId: real.groupId, inscripcionId: alumno.id, fecha, estado: fields.get("asistencia") })); } }}><strong>{alumno.identidad?.nombre ?? "Identidad no disponible"}</strong>{calificaciones ? <><span>Calificación actual: {alumno.calificaciones[0]?.valor ?? "Sin registrar"}</span><label>Calificación <input name="nota" type="number" min="0" max="10" step="0.1" required /></label></> : <label>Asistencia <select name="asistencia" defaultValue={asistencia?.estado ?? "PRESENTE"}><option value="PRESENTE">Presente</option><option value="AUSENTE">Falta</option><option value="RETARDO">Retardo</option><option value="JUSTIFICADA">Justificante</option></select></label>}<button className="secondary-button" disabled={real.busy || (!calificaciones && !fecha)}>{calificaciones ? "Guardar calificación" : "Guardar asistencia"}</button></form>;
  })}{!calificaciones && real.roster && <section className="mt-4"><h3>Historial de asistencia por fecha</h3>{!real.roster.sesiones.length && <p>No hay asistencias registradas para este grupo y materia.</p>}{real.roster.sesiones.map((clase) => <article className="demo-message mb-3" key={clase.id}><h4>{clase.fecha}</h4>{real.roster.rows.flatMap((row) => row.asistencias.filter((a) => a.sesionId === clase.id).map((a) => <p key={a.id}>{row.identidad?.nombre ?? "Identidad no disponible"} · {a.estado}</p>))}</article>)}</section>}</>}</>;
}

function Profesor({ seccion, sesion: identidad }) {
  const { grupos, materias, estudiantes, calificaciones, setCalificaciones, sesiones, asistencias, setRegistroAcademico } = useDemo();
  const gruposAsignados = gruposDeProfesor(grupos, identidad);
  const [id, setId] = useState(gruposAsignados[0]?.id || "");
  const [fecha, setFecha] = useState("");
  const [mensaje, setMensaje] = useState("");
  const grupo = gruposAsignados.find((g) => g.id === id) || gruposAsignados[0];
  const materia = materias.find((m) => m.id === grupo?.materiaId);
  const esCalificaciones = seccion === "Alumnos y calificaciones";
  useEffect(() => { if (grupo && grupo.id !== id) setId(grupo.id); }, [grupo, id]);
  if (!grupo || !materia) return <p>No hay grupos o materias asignados.</p>;
  const sesion = sesiones.find((s) => s.grupoId === id && s.materiaId === materia.id && s.fecha === fecha && s.profesorId === grupo.profesorId);
  const historial = sesiones.filter((s) => s.grupoId === id && s.materiaId === materia.id && s.profesorId === grupo.profesorId).slice().sort((a, b) => b.fecha.localeCompare(a.fecha));
  function guardarNota(e, alumnoId) {
    e.preventDefault();
    if (grupo.id !== id || grupo.profesorId !== identidad.profesorId) return;
    const nota = new FormData(e.currentTarget).get("nota");
    if (nota === "" || !Number.isFinite(Number(nota)) || Number(nota) < 0 || Number(nota) > 10) { setMensaje("Error: la calificación debe estar entre 0 y 10."); return; }
    setCalificaciones((prev) => guardarCalificacion(prev, { grupoId: id, materiaId: materia.id, profesorId: grupo.profesorId, estudianteId: alumnoId, valor: Number(nota) }));
    setMensaje(aviso);
  }
  function guardarAsistencia(e, alumnoId) {
    e.preventDefault();
    if (grupo.id !== id || grupo.profesorId !== identidad.profesorId) return;
    if (!fecha) { setMensaje("Error: selecciona la fecha de clase."); return; }
    const estado = new FormData(e.currentTarget).get("asistencia");
    if (!["Presente", "Falta", "Retardo", "Justificante"].includes(estado)) { setMensaje("Error: selecciona un estado de asistencia válido."); return; }
    setRegistroAcademico((prev) => registrarAsistencia(prev.sesiones, prev.asistencias, { grupoId: id, materiaId: materia.id, profesorId: grupo.profesorId, estudianteId: alumnoId, fecha, estado }));
    setMensaje(aviso);
  }
  return <>
    <h2>{esCalificaciones ? "Alumnos y calificaciones" : "Asistencia y horarios"}</h2>
    <p>{esCalificaciones ? "Consulta los alumnos del grupo y registra o actualiza sus calificaciones demostrativas." : "Registra la asistencia por fecha y consulta las sesiones y horarios demostrativos."}</p>
    <Selector etiqueta="Grupo" valor={grupo.id} opciones={gruposAsignados} onChange={(v) => { setId(v); setMensaje(""); }} />
    <p>Materia asignada: {materia.nombre} · Profesor: {grupo.profesorId}</p>
    {!esCalificaciones && <><p>Horario: {materia.horario || "No hay horario disponible."}</p><label>Fecha de clase <input type="date" value={fecha} onChange={(e) => { setFecha(e.target.value); setMensaje(""); }} /></label></>}
    {grupo.estudianteIds.length === 0 && <p>No hay alumnos en este grupo.</p>}
    {grupo.estudianteIds.map((alumnoId) => {
      const alumno = estudiantes.find((a) => a.id === alumnoId);
      if (!alumno) return null;
      const nota = calificaciones.find((c) => c.grupoId === id && c.materiaId === materia.id && c.estudianteId === alumnoId);
      const asistencia = asistencias.find((a) => a.sesionId === sesion?.id && a.estudianteId === alumnoId);
      return esCalificaciones ? <form className="demo-form" key={`nota-${id}-${alumnoId}`} onSubmit={(e) => guardarNota(e, alumnoId)}><strong>{alumno.nombre}</strong><span>Calificación actual: {nota?.valor ?? "Sin registrar"}</span><label>Calificación <input name="nota" type="number" min="0" max="10" step="0.1" defaultValue={nota?.valor ?? ""} required /></label><button className="secondary-button">Guardar calificación</button></form> : <form className="demo-form" key={`asistencia-${id}-${alumnoId}-${fecha}`} onSubmit={(e) => guardarAsistencia(e, alumnoId)}><strong>{alumno.nombre}</strong><label>Asistencia <select name="asistencia" defaultValue={asistencia?.estado || "Presente"}><option>Presente</option><option>Falta</option><option>Retardo</option><option>Justificante</option></select></label><button className="secondary-button">Guardar asistencia</button></form>;
    })}
    <Feedback mensaje={mensaje} />
    {!esCalificaciones && <section className="mt-4"><h3>Historial de asistencia por fecha</h3>{historial.length === 0 ? <p>No hay asistencias registradas para este grupo y materia.</p> : historial.map((clase) => <article className="demo-message mb-3" key={clase.id}><h4>{clase.fecha}</h4>{asistencias.filter((a) => a.sesionId === clase.id).map((a) => <p key={a.estudianteId}>{estudiantes.find((e) => e.id === a.estudianteId)?.nombre || "Estudiante no disponible"} · {a.estado}</p>)}</article>)}</section>}
  </>;
}
function Entrenador({ sesion, seccion }) {
  const demo = useDemo();
  const sports = useSportsTeams(true);
  const repository = sports.connection?.repository;
  const { setEquipos, accionDeportiva } = demo;
  const todosEquipos = repository ? sports.teams : demo.equipos;
  const equipos = todosEquipos.filter((t) => esEntrenadorEquipo(t, (repository ? sesion.id : sesion.entrenadorId)));
  const [id, setId] = useState(""); const [ficha, setFicha] = useState(null); const [mensaje, setMensaje] = useState("");
  const [fecha, setFecha] = useState(""); const [practica, setPractica] = useState("");
  const selected = equipos.find((t) => t.id === id) || equipos[0];
  const roster = useSportsRoster(repository, selected?.id);
  const [spaces, setSpaces] = useState([]);
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (!repository) return; let active = true; repository.spaces().then((data) => { if (active) setSpaces(data); }).catch((error) => { if (active) setMensaje(academicErrorMessage(error)); }); return () => { active = false; }; }, [repository]);
  const equipo = repository && selected ? { ...selected, jugadores: (roster.data?.inscritosDeEquipo ?? []).map((row) => ({ ...row, nombre: `${row.nombre} ${row.apellido}`, estudianteId: row.usuarioId })) } : selected;
  const asistenciasDeportivas = repository ? (roster.data?.asistenciasDeEquipo ?? []).map((row) => ({ ...row, equipoId: selected.id, practica: roster.data.verEquipo.practicas.find((p) => p.id === row.practicaId)?.horaInicio, estudianteId: roster.data.inscritosDeEquipo.find((p) => p.id === row.inscripcionId)?.usuarioId })) : demo.asistenciasDeportivas;
  async function write(action) { setSaving(true); setMensaje(""); try { await action(); roster.reload(); setMensaje("Informaci?n guardada en el servidor."); } catch (error) { setMensaje(academicErrorMessage(error)); } finally { setSaving(false); } }
  if (sports.loading) return <p role="status">Cargando equipos?</p>;
  if (sports.error) return <p role="alert">{sports.error}</p>;
  if (!equipo) return <p>No tienes equipos asignados.</p>;
  const jugadores = equipo.jugadores.filter((j) => j.estado !== "retirado");
  const historial = asistenciasDeportivas.filter((a) => a.equipoId === equipo.id);
  return <>{roster.loading && <p role="status">Cargando plantilla?</p>}{roster.error && <p role="alert">{roster.error}</p>}<h2>{seccion === "Plantilla" ? "Plantilla y deportistas" : "Prácticas y asistencia"}</h2><Selector etiqueta="Equipo asignado" valor={equipo.id} opciones={equipos} onChange={(v) => { setId(v); setFicha(null); setMensaje(""); }} />
    {seccion === "Plantilla" ? <><p>{repository ? "Fichas de integrantes inscritos." : "Fichas demostrativas de deportistas activos."}</p>{!jugadores.length && <p>No hay deportistas en la plantilla.</p>}{jugadores.map((j) => <div className="demo-form" key={j.id}><button type="button" className="secondary-button" onClick={() => setFicha(j.id)}>{j.nombre} · {j.posicion}</button></div>)}
    {ficha && <div className="detail-panel"><h3>Ficha de deportista</h3><form className="demo-form" key={ficha} onSubmit={(e) => { e.preventDefault(); const posicion = new FormData(e.currentTarget).get("posicion").trim(); if (!posicion) { setMensaje("Indica una posición válida."); return; } if (repository) { write(() => repository.position({ equipoId: equipo.id, inscripcionId: ficha, posicion })); return; } setEquipos(sesion, (prev) => prev.map((t) => t.id === equipo.id ? { ...t, jugadores: t.jugadores.map((j) => j.id === ficha ? { ...j, posicion } : j) } : t)); setMensaje(aviso); }}><strong>{jugadores.find((j) => j.id === ficha)?.nombre}</strong><label>Posición <input name="posicion" required defaultValue={jugadores.find((j) => j.id === ficha)?.posicion} /></label><button disabled={saving} className="secondary-button">Guardar ficha</button></form><button className="secondary-button" type="button" onClick={() => setFicha(null)}>Cerrar</button></div>}</> :
    <><p>Horario: {equipo.horario || "No disponible"} · {equipo.espacio || "Sede por definir"}</p><p>La asistencia deportiva es independiente de las materias.</p><label>Fecha de práctica <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} /></label>{repository ? <label>Práctica <select value={practica} onChange={(e) => setPractica(e.target.value)}><option value="">Selecciona una práctica</option>{(roster.data?.verEquipo?.practicas || []).map((p) => <option key={p.id} value={p.id}>{p.fecha} · {p.horaInicio}–{p.horaFin}</option>)}</select></label> : <label>Práctica <input value={practica} onChange={(e) => setPractica(e.target.value)} placeholder="Nombre de la práctica" /></label>}{!jugadores.some((j) => j.estudianteId) && <p>No hay estudiantes vinculados para registrar asistencia.</p>}{jugadores.filter((j) => j.estudianteId).map((j) => <form className="demo-form" key={j.id} onSubmit={(e) => { e.preventDefault(); const estado = new FormData(e.currentTarget).get("estado"); if (repository) { if (!practica) { setMensaje("Selecciona una pr?ctica registrada."); return; } write(() => repository.attendance({ equipoId: equipo.id, practicaId: practica, inscripcionId: j.id, estado: ({ Presente: "PRESENTE", Falta: "AUSENTE", Retardo: "RETARDO", Justificante: "JUSTIFICADA" })[estado] })); return; } const error = accionDeportiva(sesion, "asistenciaDeportiva", { equipoId: equipo.id, estudianteId: j.estudianteId, fecha, practica, estado }); setMensaje(error || "Asistencia guardada en memoria demostrativa."); }}><strong>{j.nombre}</strong><label>Estado <select name="estado"><option>Presente</option><option>Falta</option><option>Retardo</option><option>Justificante</option></select></label><button disabled={saving} className="secondary-button">Guardar asistencia</button></form>)}<h3>Historial de prácticas</h3>{historial.length ? historial.map((a) => <p key={a.id}>{a.fecha} · {a.practica} · {equipo.jugadores.find((j) => j.estudianteId === a.estudianteId)?.nombre} · {a.estado}</p>) : <p>Sin asistencias deportivas registradas.</p>}</>}
    {repository && seccion !== "Plantilla" && <form className="demo-form" onSubmit={(event) => { event.preventDefault(); const input = Object.fromEntries(new FormData(event.currentTarget)); write(() => repository.practice({ ...input, equipoId: equipo.id })); }}><h3>Registrar pr?ctica</h3><label>Fecha<input type="date" name="fecha" required /></label><label>Inicio<input type="time" name="horaInicio" required /></label><label>Finalizaci?n<input type="time" name="horaFin" required /></label><label>Sede<select name="ubicacionId" required><option value="">Selecciona una sede</option>{spaces.map((space) => <option key={space.id} value={space.id}>{space.nombre}</option>)}</select></label><button disabled={saving} className="secondary-button">Guardar pr?ctica</button></form>}<Feedback mensaje={mensaje} /></>;
}
const eventoVacio = { nombre: "", inicioLocal: "", finLocal: "", categoria: "Académico", lugar: "", estado: "Borrador", descripcion: "", requisitos: "", horasOfrecidas: 0, condicionesHoras: "" };
function Coordinador({ seccion }) {
  const { eventos, setEventos, ahora } = useDemo(); const [seleccion, setSeleccion] = useState(eventos[0].id); const [form, setForm] = useState(eventoVacio); const [editando, setEditando] = useState(null); const [mensaje, setMensaje] = useState(""); const evento = eventos.find((e) => e.id === seleccion);
  function guardar(e) { e.preventDefault(); try { const id = editando || `evento-${Date.now()}-${Math.random().toString(36).slice(2)}`; const siguiente = guardarEvento(eventos, form, id); setEventos(siguiente); setSeleccion(id); setForm(eventoVacio); setEditando(null); setMensaje(aviso); } catch (error) { setMensaje(error.message); } }
  function cambiarEstado(id, estado) { setEventos((prev) => prev.map((item) => item.id !== seleccion ? item : { ...item, asistentes: item.asistentes.map((a) => a.id === id ? { ...a, estado, ...(estado === "Cancelada" ? { asistio: false } : {}) } : a) })); setMensaje(aviso); }
  function cambiarAsistencia(id, asistio) { setEventos((prev) => prev.map((item) => item.id !== seleccion ? item : { ...item, asistentes: item.asistentes.map((a) => a.id === id ? { ...a, asistio } : a) })); setMensaje(aviso); }
  return <><h2>{seccion === "Inscripciones" ? "Inscripciones a eventos" : "Eventos universitarios"}</h2><Selector etiqueta="Evento" valor={seleccion} opciones={eventos} onChange={(v) => { setSeleccion(v); setMensaje(""); }} /><p>{evento.fecha} · {evento.categoria} · {evento.lugar} · {evento.estado} · {estadoTemporal(evento, ahora)}</p>{seccion === "Inscripciones" ? <><h3>Asistentes</h3>{evento.asistentes.length === 0 && <p>No hay inscripciones demostrativas.</p>}{evento.asistentes.map((a) => <div className="demo-form" key={a.id}><strong>{a.nombre}</strong><label>Estado <select value={a.estado} onChange={(e) => cambiarEstado(a.id, e.target.value)}><option>Pendiente</option><option>Confirmada</option><option>Cancelada</option></select></label><label>Asistencia confirmada <input type="checkbox" checked={Boolean(a.asistio)} disabled={a.estado === "Cancelada"} onChange={(e) => cambiarAsistencia(a.id, e.target.checked)} /></label></div>)}</> : <><button type="button" className="secondary-button" onClick={() => { const { id, asistentes, ...datos } = evento; const rango = rangoEvento(evento); setForm({ ...datos, estado: datos.estado === "Planeado" ? "Borrador" : datos.estado, inicioLocal: fechaLocalCampus(new Date(rango.inicio).toISOString()), finLocal: fechaLocalCampus(new Date(rango.fin).toISOString()) }); setEditando(id); }}>Editar evento</button><form className="demo-form" onSubmit={guardar}><h3>{editando ? "Editar evento" : "Crear evento"}</h3><label>Nombre <input value={form.nombre} maxLength="100" required onChange={(e) => setForm({ ...form, nombre: e.target.value })} /></label><label>Inicio (hora de Chihuahua) <input type="datetime-local" required value={form.inicioLocal} onChange={(e) => setForm({ ...form, inicioLocal: e.target.value })} /></label><label>Finalización (hora de Chihuahua) <input type="datetime-local" required value={form.finLocal} onChange={(e) => setForm({ ...form, finLocal: e.target.value })} /></label><label>Categoría <select value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })}><option>Académico</option><option>Cultura</option><option>Deportes</option><option>Comunidad</option><option>Voluntariado</option></select></label><label>Lugar <input value={form.lugar} maxLength="100" required onChange={(e) => setForm({ ...form, lugar: e.target.value })} /></label><label>Estado <select value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value })}><option>Borrador</option><option>Publicado</option><option>Finalizado</option><option>Cancelado</option></select></label><label>Descripción <input value={form.descripcion || ""} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} /></label><label>Requisitos <input value={form.requisitos || ""} onChange={(e) => setForm({ ...form, requisitos: e.target.value })} /></label><label>Horas becarias ofrecidas <input type="number" min="0" step="0.1" value={form.horasOfrecidas ?? 0} onChange={(e) => setForm({ ...form, horasOfrecidas: e.target.value })} /></label><label>Condiciones de horas <input value={form.condicionesHoras || ""} onChange={(e) => setForm({ ...form, condicionesHoras: e.target.value })} /></label><button className="nav-register-button">Guardar evento</button>{editando && <button type="button" className="secondary-button" onClick={() => { setEditando(null); setForm(eventoVacio); }}>Cancelar edición</button>}</form></>}<Feedback mensaje={mensaje} /></>;
}
function Admin({ seccion }) {
  const { usuarios, setUsuarios } = useDemo(); const [modulos, setModulos] = useState(modulosIniciales); const [nombre, setNombre] = useState(""); const [correo, setCorreo] = useState(""); const [rol, setRol] = useState("estudiante"); const [mensaje, setMensaje] = useState("");
  function agregar(e) { e.preventDefault(); const email = correo.trim().toLowerCase(); if (!nombre.trim() || !email || !e.currentTarget.checkValidity()) { setMensaje("Error: revisa el nombre y el correo."); return; } if (usuarios.some((u) => u.correo.toLowerCase() === email)) { setMensaje("Error: el correo ya existe en esta demostración."); return; } setUsuarios((prev) => [...prev, { id: `demo-${Date.now()}`, nombre: nombre.trim(), correo: email, rol, estado: "Activo" }]); setNombre(""); setCorreo(""); setMensaje(aviso); }
  function actualizar(id, cambios) { setUsuarios((prev) => prev.map((u) => u.id === id ? { ...u, ...cambios } : u)); setMensaje(aviso); }
  return <>{seccion === "Usuarios y roles" ? <><h2>Usuarios y roles</h2>{usuarios.length === 0 && <p>No hay usuarios demostrativos.</p>}{usuarios.map((u) => <div className="demo-form" key={u.id}><strong>{u.nombre} · {u.correo}</strong><label>Rol <select value={u.rol} onChange={(e) => actualizar(u.id, { rol: e.target.value })}>{rolesDemo.map((r) => <option key={r.id} value={r.id}>{r.etiqueta}</option>)}</select></label><button type="button" className="secondary-button" onClick={() => actualizar(u.id, { estado: u.estado === "Activo" ? "Inactivo" : "Activo" })}>{u.estado} · cambiar</button></div>)}<form className="demo-form" onSubmit={agregar}><h3>Agregar usuario demo</h3><label>Nombre <input required maxLength="100" value={nombre} onChange={(e) => setNombre(e.target.value)} /></label><label>Correo <input type="email" required value={correo} onChange={(e) => setCorreo(e.target.value)} /></label><label>Rol <select value={rol} onChange={(e) => setRol(e.target.value)}>{rolesDemo.map((r) => <option key={r.id} value={r.id}>{r.etiqueta}</option>)}</select></label><button className="nav-register-button">Agregar</button></form></> : <><h2 className="mt-4">Módulos</h2>{modulos.map((m) => <div className="demo-form" key={m.id}><strong>{m.nombre}</strong><button type="button" className="secondary-button" onClick={() => { setModulos((prev) => prev.map((item) => item.id === m.id ? { ...item, activo: !item.activo } : item)); setMensaje(aviso); }}>{m.activo ? "Activo" : "Inactivo"} · cambiar</button></div>)}</>}<Feedback mensaje={mensaje} /></>;
}
export function RoleOperations({ rol, seccion, sesion, realAcademic }) { if (rol === "profesor" && realAcademic) return <ProfesorReal key={seccion} repository={realAcademic} seccion={seccion} />; if (rol === "profesor") return <Profesor key={seccion} seccion={seccion} sesion={sesion} />; if (rol === "entrenador") return <Entrenador sesion={sesion} seccion={seccion} />; if (rol === "coordinador") return <Coordinador seccion={seccion} />; if (rol === "admin") return <Admin seccion={seccion} />; return null; }
