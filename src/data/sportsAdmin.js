import { permiteDeporte, entrenadoresDemo } from "./authDemo.js";
import { estudiantesDemo } from "./academicDemo.js";
import { fechaLocalCampus, fechaCampusAISO } from "./eventTime.js";

export const entrenadoresEquipo = (equipo) => equipo.entrenadorIds ?? (equipo.entrenadorId ? [equipo.entrenadorId] : []);
export const esEntrenadorEquipo = (equipo, id) => Boolean(id) && entrenadoresEquipo(equipo).includes(id);
export const equipoPublico = (equipo) => equipo.estado === "activo" && equipo.publicado === true;
export const partidoPublico = (partido, equipos, torneos) => partido.publicado === true && partido.estado !== "cancelado" && [partido.localId, partido.visitanteId].every((id) => equipos.some((e) => e.id === id && equipoPublico(e))) && (!partido.torneoId || torneos.some((t) => t.id === partido.torneoId && t.publicado && t.estado !== "cancelado"));
export const torneoPublico = (torneo, ahora = Date.now()) => torneo.publicado === true && !["cancelado", "finalizado"].includes(torneo.estado) && Number.isFinite(Date.parse(fechaCampusAISO(`${torneo.fin}T23:59`))) && Date.parse(fechaCampusAISO(`${torneo.fin}T23:59`)) + 60000 > ahora;
export const partidosEquipo = (partidos, equipoId) => partidos.filter((p) => p.localId === equipoId || p.visitanteId === equipoId);
const partidoDentroDeTorneo = (partido, torneo) => {
  const inicio = fechaLocalCampus(partido.fechaHora).slice(0, 10);
  const fin = partido.finAt ? fechaLocalCampus(partido.finAt).slice(0, 10) : inicio;
  return Boolean(inicio && fin && inicio >= torneo.inicio && fin <= torneo.fin);
};
export const equiposEstudiante = (equipos, estudianteId) => equipos.filter((e) => e.jugadores?.some((j) => j.estudianteId === estudianteId && j.estado !== "retirado"));

export function participantesTorneo(equipos, participaciones, torneoId) {
  const ids = new Set(participaciones.filter((p) => p.torneoId === torneoId && p.estado === "inscrito").map((p) => p.equipoId));
  return equipos.filter((equipo) => ids.has(equipo.id));
}
export function torneosEquipo(torneos, participaciones, equipoId) {
  const ids = new Set(participaciones.filter((p) => p.equipoId === equipoId && p.estado === "inscrito").map((p) => p.torneoId));
  return torneos.filter((torneo) => ids.has(torneo.id));
}
export function equiposInscribibles(equipos, participaciones, torneo) {
  if (!torneo) return [];
  const inscritos = new Set(participantesTorneo(equipos, participaciones, torneo.id).map((equipo) => equipo.id));
  return equipos.filter((equipo) => equipo.estado === "activo" && equipo.disciplina === torneo.disciplina && !inscritos.has(equipo.id));
}

export function actualizarEquiposAsignados(equipos, sesion, propuestos) {
  if (!permiteDeporte(sesion?.rol, "consultar_asignados") || !sesion.entrenadorId) return equipos;
  return equipos.map((equipo) => esEntrenadorEquipo(equipo, sesion.entrenadorId) ? { ...equipo, jugadores: (equipo.jugadores || []).map((anterior) => { const propuesto = propuestos.find((e) => e.id === equipo.id)?.jugadores?.find((j) => j.id === anterior.id); return propuesto ? { ...anterior, posicion: propuesto.posicion } : anterior; }) } : equipo);
}

export function operarDeporte(estado, sesion, tipo, datos, usuarios) {
  const permiso = { equipo: "gestionar_equipos", plantilla: "gestionar_equipos", asistenciaDeportiva: "consultar_asignados", disciplina: "gestionar_disciplinas", categoria: "gestionar_equipos", torneo: "gestionar_torneos", participacion: "gestionar_torneos", partido: "gestionar_partidos", reportar: "reportar_resultado", publicar: "gestionar_resultados", rechazar: "gestionar_resultados" }[tipo];
  if (!permiso || !permiteDeporte(sesion?.rol, permiso)) throw new Error("El rol no tiene permiso para esta operación demostrativa.");
  const noVacio = (v) => typeof v === "string" && v.trim().length > 0;
  const buscar = (items, id) => items.find((item) => item.id === id);
  if (tipo === "disciplina") {
    if (!noVacio(datos.nombre) || estado.disciplinas.some((d) => d.toLowerCase() === datos.nombre.trim().toLowerCase())) throw new Error("La disciplina está vacía o ya existe.");
    return { ...estado, disciplinas: [...estado.disciplinas, datos.nombre.trim()] };
  }
  if (tipo === "categoria") {
    const categorias = estado.categorias || [];
    if (!noVacio(datos.nombre) || categorias.some((c) => c.toLocaleLowerCase("es-MX") === datos.nombre.trim().toLocaleLowerCase("es-MX"))) throw new Error("La categoría está vacía o ya existe.");
    return { ...estado, categorias: [...categorias, datos.nombre.trim()] };
  }
  if (tipo === "equipo") {
    const entrenadores = datos.entrenadorIds ?? (datos.entrenadorId ? [datos.entrenadorId] : []);
    const disponibles = usuarios ? usuarios.filter((u) => u.rol === "entrenador" && u.estado === "Activo").map((u) => u.entrenadorId || u.id) : entrenadoresDemo.map((e) => e.id);
    if (!noVacio(datos.id) || !noVacio(datos.nombre) || !estado.disciplinas.includes(datos.disciplina) || !Array.isArray(entrenadores) || new Set(entrenadores).size !== entrenadores.length || entrenadores.some((id) => !disponibles.includes(id)) || !["activo", "inactivo"].includes(datos.estado)) throw new Error("Completa el equipo, disciplina y estado y selecciona entrenadores activos válidos.");
    if (estado.categorias && !estado.categorias.includes(datos.categoria)) throw new Error("Selecciona una categoría registrada.");
    if (estado.equipos.some((e) => e.id !== datos.id && e.nombre.trim().toLocaleLowerCase("es-MX") === datos.nombre.trim().toLocaleLowerCase("es-MX"))) throw new Error("Ya existe un equipo con ese nombre.");
    const anterior = buscar(estado.equipos, datos.id);
    if (anterior && anterior.disciplina !== datos.disciplina && (estado.partidos.some((p) => p.localId === datos.id || p.visitanteId === datos.id) || estado.participaciones.some((p) => p.equipoId === datos.id))) throw new Error("No se puede cambiar la disciplina de un equipo con partidos o participaciones.");
    const equipo = { ...anterior, ...datos, nombre: datos.nombre.trim(), entrenadorIds: entrenadores, publicado: Boolean(datos.publicado), jugadores: anterior?.jugadores || [] };
    return { ...estado, equipos: anterior ? estado.equipos.map((e) => e.id === equipo.id ? equipo : e) : [...estado.equipos, equipo] };
  }
  if (tipo === "plantilla") {
    const equipo = buscar(estado.equipos, datos.equipoId);
    const estudiante = buscar(estudiantesDemo, datos.estudianteId);
    if (!equipo || !estudiante || !["activo", "retirado"].includes(datos.estado)) throw new Error("Selecciona un equipo y estudiante válidos.");
    const previo = equipo.jugadores.find((j) => j.estudianteId === estudiante.id);
    if (datos.estado === "activo" && previo?.estado !== "retirado" && previo) throw new Error("El estudiante ya pertenece a la plantilla.");
    if (datos.estado === "retirado" && (!previo || previo.estado === "retirado")) throw new Error("El estudiante no pertenece a la plantilla activa.");
    const jugador = { ...previo, id: previo?.id || `jugador:${equipo.id}:${estudiante.id}`, estudianteId: estudiante.id, nombre: estudiante.nombre, posicion: previo?.posicion || "Por definir", estado: datos.estado };
    return { ...estado, equipos: estado.equipos.map((e) => e.id === equipo.id ? { ...e, jugadores: previo ? e.jugadores.map((j) => j.id === previo.id ? jugador : j) : [...e.jugadores, jugador] } : e) };
  }
  if (tipo === "asistenciaDeportiva") {
    const equipo = buscar(estado.equipos, datos.equipoId);
    if (!equipo || !esEntrenadorEquipo(equipo, sesion.entrenadorId) || !equipo.jugadores.some((j) => j.estudianteId === datos.estudianteId && j.estado !== "retirado")) throw new Error("Selecciona un deportista de un equipo asignado.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(datos.fecha) || !noVacio(datos.practica) || !["Presente", "Falta", "Retardo", "Justificante"].includes(datos.estado)) throw new Error("Completa fecha, práctica y estado de asistencia.");
    const registros = estado.asistenciasDeportivas || [];
    const id = `${equipo.id}:${datos.estudianteId}:${datos.fecha}:${datos.practica.trim().toLocaleLowerCase("es-MX")}`;
    const registro = { ...datos, practica: datos.practica.trim(), id, entrenadorId: sesion.entrenadorId };
    return { ...estado, asistenciasDeportivas: [...registros.filter((a) => a.id !== id), registro] };
  }
  if (tipo === "torneo") {
    if (![datos.id, datos.nombre, datos.descripcion, datos.temporada, datos.inicio, datos.fin, datos.lugar].every(noVacio) || !estado.disciplinas.includes(datos.disciplina) || datos.inicio > datos.fin || !["planificación", "inscripciones abiertas", "en curso", "finalizado", "cancelado"].includes(datos.estado)) throw new Error("Completa los datos del torneo y verifica las fechas.");
    const fechaValida = (fecha) => /^\d{4}-\d{2}-\d{2}$/.test(fecha) && Number.isFinite(Date.parse(`${fecha}T00:00:00Z`)) && new Date(`${fecha}T00:00:00Z`).toISOString().slice(0, 10) === fecha;
    if (!fechaValida(datos.inicio) || !fechaValida(datos.fin)) throw new Error("Indica fechas válidas para el torneo.");
    const anterior = buscar(estado.torneos, datos.id);
    if (estado.torneos.some((t) => t.id !== datos.id && t.nombre.trim().toLocaleLowerCase("es-MX") === datos.nombre.trim().toLocaleLowerCase("es-MX") && t.temporada.trim().toLocaleLowerCase("es-MX") === datos.temporada.trim().toLocaleLowerCase("es-MX"))) throw new Error("Ya existe un torneo con ese nombre y temporada.");
    if (anterior && anterior.disciplina !== datos.disciplina && estado.participaciones.some((p) => p.torneoId === datos.id)) throw new Error("No se puede cambiar la disciplina de un torneo con participaciones.");
    if (estado.partidos.some((p) => p.torneoId === datos.id && p.estado !== "cancelado" && !partidoDentroDeTorneo(p, datos))) throw new Error("Las fechas del torneo deben incluir sus partidos existentes.");
    const { equipoIds, fechaInscripcion, ...camposTorneo } = datos;
    const torneo = { ...anterior, ...camposTorneo, coordinadorId: anterior?.coordinadorId || "coordinador-demo" };
    let siguiente = { ...estado, torneos: anterior ? estado.torneos.map((t) => t.id === torneo.id ? torneo : t) : [...estado.torneos, torneo] };
    if (equipoIds !== undefined) {
      if (!Array.isArray(equipoIds) || equipoIds.some((id) => !noVacio(id)) || new Set(equipoIds).size !== equipoIds.length) throw new Error("La selección contiene equipos duplicados o inválidos.");
      const inscritos = estado.participaciones.filter((p) => p.torneoId === torneo.id && p.estado === "inscrito").map((p) => p.equipoId);
      for (const equipoId of inscritos.filter((id) => !equipoIds.includes(id))) siguiente = operarDeporte(siguiente, sesion, "participacion", { torneoId: torneo.id, equipoId, estado: "retirado" }, usuarios);
      for (const equipoId of equipoIds.filter((id) => !inscritos.includes(id))) siguiente = operarDeporte(siguiente, sesion, "participacion", { torneoId: torneo.id, equipoId, estado: "inscrito", fechaInscripcion }, usuarios);
    }
    return siguiente;
  }
  if (tipo === "participacion") {
    const torneo = buscar(estado.torneos, datos.torneoId); const equipo = buscar(estado.equipos, datos.equipoId);
    if (!torneo) throw new Error("Selecciona un torneo existente.");
    if (!equipo) throw new Error("Selecciona un equipo existente.");
    if (datos.estado === "inscrito" && equipo.estado !== "activo") throw new Error("No se puede inscribir un equipo inactivo.");
    if (torneo.disciplina !== equipo.disciplina) throw new Error("El equipo debe pertenecer a la misma disciplina del torneo.");
    const anterior = estado.participaciones.find((p) => p.torneoId === torneo.id && p.equipoId === equipo.id);
    if (datos.estado === "inscrito") {
      if (torneo.estado !== "inscripciones abiertas") throw new Error("El torneo no admite inscripciones. Cambia su estado a «inscripciones abiertas».");
      if (anterior?.estado === "inscrito") throw new Error("El equipo ya está inscrito en este torneo.");
    } else if (datos.estado === "retirado") {
      if (!anterior || anterior.estado !== "inscrito" || ["finalizado", "cancelado"].includes(torneo.estado)) throw new Error("No se puede retirar esta participación.");
      if (estado.partidos.some((p) => p.torneoId === torneo.id && p.estado === "programado" && [p.localId, p.visitanteId].includes(equipo.id))) throw new Error("Cancela o reprograma los partidos pendientes antes de retirar el equipo.");
    } else throw new Error("Estado de participación no válido.");
    const participacion = { id: anterior?.id || `participacion:${torneo.id}:${equipo.id}`, torneoId: torneo.id, equipoId: equipo.id, fechaInscripcion: datos.fechaInscripcion || anterior?.fechaInscripcion, estado: datos.estado };
    return { ...estado, participaciones: anterior ? estado.participaciones.map((p) => p.id === anterior.id ? participacion : p) : [...estado.participaciones, participacion] };
  }
  if (tipo === "partido") {
    const local = buscar(estado.equipos, datos.localId); const visitante = buscar(estado.equipos, datos.visitanteId); const torneo = datos.torneoId ? buscar(estado.torneos, datos.torneoId) : null; const anterior = buscar(estado.partidos, datos.id);
    if (!noVacio(datos.id) || !local || !visitante || local.id === visitante.id || (datos.estado === "programado" && (local.estado !== "activo" || visitante.estado !== "activo")) || local.disciplina !== visitante.disciplina || !noVacio(datos.lugar) || !datos.fechaHora || Number.isNaN(Date.parse(datos.fechaHora)) || !["programado", "cancelado"].includes(datos.estado)) throw new Error("Revisa equipos activos distintos de la misma disciplina, fecha y lugar.");
    if (datos.finAt && (!Number.isFinite(Date.parse(datos.finAt)) || Date.parse(datos.finAt) <= Date.parse(datos.fechaHora))) throw new Error("La finalización debe ser posterior al inicio del partido.");
    if (anterior?.estado === "finalizado") throw new Error("Un partido finalizado no puede reprogramarse aquí.");
    if (datos.torneoId && (!torneo || torneo.disciplina !== local.disciplina || ["finalizado", "cancelado"].includes(torneo.estado) || ![local.id, visitante.id].every((id) => estado.participaciones.some((p) => p.torneoId === torneo.id && p.equipoId === id && p.estado === "inscrito")))) throw new Error("Ambos equipos deben estar inscritos en un torneo activo de su disciplina.");
    if (torneo && !partidoDentroDeTorneo(datos, torneo)) throw new Error("El inicio y la finalización del partido deben estar dentro de las fechas del torneo en Chihuahua.");
    if (datos.estado === "programado" && estado.partidos.some((p) => p.id !== datos.id && p.estado !== "cancelado" && (p.torneoId || "") === (datos.torneoId || "") && Date.parse(p.fechaHora) === Date.parse(datos.fechaHora) && ((p.localId === local.id && p.visitanteId === visitante.id) || (p.localId === visitante.id && p.visitanteId === local.id)))) throw new Error("Ya existe un partido entre estos equipos en la misma fecha y torneo.");
    const partido = { ...anterior, ...datos, disciplina: local.disciplina };
    const cambioRelevante = anterior && ["localId", "visitanteId", "torneoId", "fechaHora", "finAt", "lugar", "estado"].some((clave) => (anterior[clave] || "") !== (partido[clave] || ""));
    return { ...estado, partidos: anterior ? estado.partidos.map((p) => p.id === partido.id ? partido : p) : [...estado.partidos, partido], reportes: cambioRelevante ? estado.reportes.map((r) => r.partidoId === partido.id && r.estado === "pendiente" ? { ...r, estado: "rechazado" } : r) : estado.reportes };
  }
  const partido = buscar(estado.partidos, datos.partidoId);
  if (tipo === "rechazar") {
    const reporte = estado.reportes.find((r) => r.partidoId === datos.partidoId && r.estado === "pendiente");
    if (!reporte || !partido || partido.estado !== "programado") throw new Error("No hay un reporte pendiente para rechazar.");
    return { ...estado, reportes: estado.reportes.map((r) => r.partidoId === partido.id ? { ...r, estado: "rechazado" } : r) };
  }
  if (!partido || partido.estado === "cancelado" || !Number.isInteger(datos.local) || datos.local < 0 || !Number.isInteger(datos.visitante) || datos.visitante < 0) throw new Error("Selecciona un partido válido y marcadores enteros no negativos.");
  if (tipo === "reportar") {
    if (partido.estado !== "programado" || !sesion.entrenadorId || !estado.equipos.some((e) => [partido.localId, partido.visitanteId].includes(e.id) && esEntrenadorEquipo(e, sesion.entrenadorId))) throw new Error("El entrenador sólo puede reportar partidos programados de sus equipos.");
    return { ...estado, reportes: [...estado.reportes.filter((r) => r.partidoId !== partido.id), { ...datos, entrenadorId: sesion.entrenadorId, estado: "pendiente" }] };
  }
  if (tipo === "publicar") {
    const reporte = estado.reportes.find((r) => r.partidoId === partido.id);
    if (reporte?.estado === "rechazado") throw new Error("El reporte fue rechazado; debe enviarse de nuevo antes de publicarlo.");
    if (partido.estado !== "finalizado" && reporte?.estado !== "pendiente") throw new Error("Se requiere un reporte pendiente del entrenador para aprobar el resultado.");
    if (reporte?.estado === "pendiente" && (reporte.local !== datos.local || reporte.visitante !== datos.visitante)) throw new Error("El marcador no coincide con el reporte pendiente.");
    return { ...estado, partidos: estado.partidos.map((p) => p.id === partido.id ? { ...p, estado: "finalizado" } : p), resultados: [...estado.resultados.filter((r) => r.partidoId !== partido.id), { ...datos, fechaRegistro: datos.fechaRegistro, estado: "publicado" }], reportes: estado.reportes.map((r) => r.partidoId === partido.id ? { ...r, estado: "validado" } : r) };
  }
  return estado;
}
