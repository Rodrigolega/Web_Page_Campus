import { eventoPublicoVigente, fechaCampusAISO } from "./eventTime.js";

export function guardarEvento(eventos, formulario, id) {
  const inicioAt = fechaCampusAISO(formulario.inicioLocal); const finAt = fechaCampusAISO(formulario.finLocal);
  if (!formulario.nombre?.trim() || !formulario.lugar?.trim() || !inicioAt || !finAt || Date.parse(finAt) <= Date.parse(inicioAt)) throw new Error("Completa nombre y lugar; la finalización debe ser posterior al inicio en Chihuahua.");
  if (eventos.some((e) => e.id !== id && e.nombre.trim().toLocaleLowerCase("es-MX") === formulario.nombre.trim().toLocaleLowerCase("es-MX") && (e.inicioAt || fechaCampusAISO(`${e.fecha}T${/^\d{2}:\d{2}/.test(e.hora || "") ? e.hora.slice(0, 5) : "00:00"}`)) === inicioAt)) throw new Error("Ya existe un evento con ese nombre y fecha de inicio.");
  if (!["Borrador", "Publicado", "Finalizado", "Cancelado"].includes(formulario.estado)) throw new Error("Selecciona un estado administrativo válido.");
  const horasOfrecidas = Number(formulario.horasOfrecidas || 0);
  if (!Number.isFinite(horasOfrecidas) || horasOfrecidas < 0 || (horasOfrecidas > 0 && !formulario.condicionesHoras?.trim())) throw new Error("Indica horas válidas y sus condiciones.");
  const previo = eventos.find((e) => e.id === id);
  const evento = { ...previo, ...formulario, id, nombre: formulario.nombre.trim(), lugar: formulario.lugar.trim(), horasOfrecidas, inicioAt, finAt, fecha: formulario.inicioLocal.slice(0, 10), hora: formulario.inicioLocal.slice(11, 16), asistentes: previo?.asistentes || [] };
  return previo ? eventos.map((e) => e.id === id ? evento : e) : [...eventos, evento];
}

export function cambiarInscripcion(eventos, eventoId, estudiante, ahora = Date.now()) {
  return eventos.map((evento) => {
    if (evento.id !== eventoId || !eventoPublicoVigente(evento, ahora)) return evento;
    const actual = evento.asistentes.find((a) => a.estudianteId === estudiante.id);
    const asistentes = actual ? evento.asistentes.map((a) => a.estudianteId === estudiante.id ? { ...a, estado: a.estado === "Cancelada" ? "Pendiente" : "Cancelada", asistio: false } : a) : [...evento.asistentes, { id: `ins-${evento.id}-${estudiante.id}`, estudianteId: estudiante.id, nombre: estudiante.nombre, estado: "Pendiente", asistio: false }];
    return { ...evento, asistentes };
  });
}
export function registrarHoras(horas, eventos, { estudianteId, eventoId, semestre, cantidad, responsableId, id }) {
  const evento = eventos.find((e) => e.id === eventoId);
  const participante = evento?.asistentes.find((a) => a.estudianteId === estudianteId && a.estado !== "Cancelada");
  if (!evento || !participante || !evento.horasOfrecidas || !semestre.trim() || !Number.isFinite(cantidad) || cantidad <= 0 || cantidad > Number(evento.horasOfrecidas)) throw new Error("Selecciona una participación activa y una cantidad válida para la actividad.");
  if (!participante.asistio) throw new Error("Confirma la asistencia antes de registrar horas.");
  if (horas.some((h) => h.eventoId === eventoId && h.estudianteId === estudianteId)) throw new Error("Ya hay horas registradas para esta participación.");
  return [...horas, { id, estudianteId, eventoId, semestre: semestre.trim(), horas: cantidad, responsableId, estado: "pendiente" }];
}
export function actividadesBecarias(eventos) {
  return eventos.filter((e) => Number(e.horasOfrecidas) > 0 && !["Borrador", "Cancelado"].includes(e.estado));
}
export function rechazarHoras(horas, id) {
  const registro = horas.find((h) => h.id === id);
  if (!registro || registro.estado !== "pendiente") throw new Error("Sólo se pueden rechazar horas pendientes.");
  return horas.map((h) => h.id === id ? { ...h, estado: "rechazada" } : h);
}
export function validarHoras(horas, eventos, id) {
  const registro = horas.find((h) => h.id === id);
  const evento = eventos.find((e) => e.id === registro?.eventoId);
  const participante = evento?.asistentes.find((a) => a.estudianteId === registro?.estudianteId);
  if (!registro || registro.estado !== "pendiente" || !participante?.asistio || participante.estado === "Cancelada") throw new Error("La participación debe tener asistencia confirmada antes de validar las horas.");
  return horas.map((h) => h.id === id ? { ...h, estado: "validada" } : h);
}
export function oportunidadesPara(eventos, estudianteId, ahora = Date.now()) {
  return eventos.filter((e) => eventoPublicoVigente(e, ahora)).map((e) => ({ ...e, participacion: e.asistentes.find((a) => a.estudianteId === estudianteId) }));
}
