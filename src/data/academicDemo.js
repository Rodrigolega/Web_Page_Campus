export const estudiantesDemo = [
  { id: "a1", nombre: "Andrea Martínez", correo: "andrea@campus.demo", carrera: "Ingeniería en Sistemas", semestre: "4° semestre", matricula: "CH-2026-1042" },
  { id: "a2", nombre: "Carlos Rivera", correo: "carlos@campus.demo", carrera: "Ingeniería en Sistemas", semestre: "4° semestre", matricula: "CH-2026-1043" },
  { id: "a3", nombre: "Mariana Soto", correo: "mariana@campus.demo", carrera: "Ingeniería en Sistemas", semestre: "3° semestre", matricula: "CH-2026-1044" },
  { id: "a4", nombre: "Sofía Núñez", correo: "sofia@campus.demo", carrera: "Ingeniería en Sistemas", semestre: "3° semestre", matricula: "CH-2026-1045" },
  { id: "a5", nombre: "Diego Pérez", correo: "diego@campus.demo", carrera: "Ingeniería en Sistemas", semestre: "5° semestre", matricula: "CH-2026-1046" },
];

export const materiasDemoCompartidas = [
  { id: "m-web", nombre: "Programación para Internet", horario: "Martes y jueves · 11:00" },
  { id: "m-alg", nombre: "Algoritmos", horario: "Lunes y miércoles · 09:00" },
  { id: "m-bd", nombre: "Bases de datos", horario: "Viernes · 10:00" },
];

export const gruposAcademicosDemo = [
  { id: "g1", nombre: "IS-401", materiaId: "m-web", profesorId: "profesor-demo", estudianteIds: ["a1", "a2"] },
  { id: "g2", nombre: "IS-305", materiaId: "m-alg", profesorId: "profesor-dos", estudianteIds: ["a3", "a4"] },
  { id: "g3", nombre: "IS-501", materiaId: "m-bd", profesorId: "profesor-tres", estudianteIds: ["a1", "a5"] },
];

export const calificacionesIniciales = [
  { estudianteId: "a1", materiaId: "m-web", grupoId: "g1", profesorId: "profesor-demo", valor: 9 },
  { estudianteId: "a2", materiaId: "m-web", grupoId: "g1", profesorId: "profesor-demo", valor: 8 },
  { estudianteId: "a3", materiaId: "m-alg", grupoId: "g2", profesorId: "profesor-dos", valor: 9.5 },
];

export function gruposDeProfesor(grupos, sesion) {
  return sesion?.rol === "profesor" && sesion.profesorId ? grupos.filter((grupo) => grupo.profesorId === sesion.profesorId) : [];
}

export function asignarProfesor(grupos, grupoId, profesorId, usuarios) {
  if (!usuarios.some((u) => u.id === profesorId && u.rol === "profesor" && u.estado === "Activo")) throw new Error("Selecciona un profesor activo.");
  if (!grupos.some((g) => g.id === grupoId)) throw new Error("Selecciona un grupo válido.");
  return grupos.map((g) => g.id === grupoId ? { ...g, profesorId } : g);
}

export function guardarCalificacion(registros, registro) {
  return [...registros.filter((r) => !(r.estudianteId === registro.estudianteId && r.grupoId === registro.grupoId && r.materiaId === registro.materiaId)), registro];
}

export function registrarAsistencia(sesiones, asistencias, { grupoId, materiaId, profesorId, fecha, estudianteId, estado }) {
  const existente = sesiones.find((s) => s.grupoId === grupoId && s.materiaId === materiaId && s.fecha === fecha && s.profesorId === profesorId);
  const sesion = existente || { id: `sesion:${grupoId}:${materiaId}:${profesorId}:${fecha}`, grupoId, materiaId, profesorId, fecha };
  return {
    sesiones: existente ? sesiones : [...sesiones, sesion],
    asistencias: [...asistencias.filter((a) => !(a.sesionId === sesion.id && a.estudianteId === estudianteId)), { sesionId: sesion.id, estudianteId, estado }],
  };
}
