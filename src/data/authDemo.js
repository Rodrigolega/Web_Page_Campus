export const ROLES = {
  ESTUDIANTE: "estudiante",
  PROFESOR: "profesor",
  ENTRENADOR: "entrenador",
  COORDINADOR: "coordinador",
  BECARIO: "becario",
  ADMIN: "admin",
};

// Capacidades de demostración; la autorización real corresponderá al backend.
export const permisosDeportivos = {
  estudiante: ["favoritos"], entrenador: ["consultar_asignados", "reportar_resultado"],
  coordinador: ["gestionar_resultados", "gestionar_torneos", "gestionar_partidos"], admin: ["gestionar_equipos", "gestionar_disciplinas"],
};
export function permiteDeporte(rol, permiso) { return permisosDeportivos[rol]?.includes(permiso) || false; }
export const permisosPedidos = { estudiante: ["crear", "consultar_propios"], admin: ["consultar_todos", "actualizar_estado"] };
export function permitePedido(rol, permiso) { return permisosPedidos[rol]?.includes(permiso) || false; }
export const permisosEditoriales = { admin: ["gestionar"], coordinador: ["proponer"], entrenador: ["proponer"], profesor: ["proponer"] };
export function permiteEditorial(rol, permiso) { return permisosEditoriales[rol]?.includes(permiso) || false; }
export const entrenadoresDemo = [
  { id: "entrenador-demo", nombre: "Lucía Torres" },
  { id: "otro-entrenador-demo", nombre: "Daniel Vega" },
];

export const rolesDemo = [
  { id: ROLES.ESTUDIANTE, etiqueta: "Estudiante" },
  { id: ROLES.PROFESOR, etiqueta: "Profesor" },
  { id: ROLES.ENTRENADOR, etiqueta: "Entrenador" },
  { id: ROLES.COORDINADOR, etiqueta: "Coordinador" },
  { id: ROLES.BECARIO, etiqueta: "Responsable de becas" },
  { id: ROLES.ADMIN, etiqueta: "Administrador" },
];

export const permisosPorRol = {
  [ROLES.ESTUDIANTE]: ["perfil", "academico", "credencial", "mis-eventos", "pedidos", "horas-becarias", "mis-favoritos", "mis-equipos"],
  [ROLES.PROFESOR]: ["perfil", "docencia"],
  [ROLES.ENTRENADOR]: ["perfil", "entrenamiento"],
  [ROLES.COORDINADOR]: ["perfil", "gestion-eventos"],
  [ROLES.BECARIO]: ["perfil", "gestion-becas"],
  [ROLES.ADMIN]: ["perfil", "administracion"],
};

export const navegacionPorRol = {
  [ROLES.ESTUDIANTE]: [{ id: "perfil", etiqueta: "Mi perfil" }, { id: "academico", etiqueta: "Académico" }, { id: "credencial", etiqueta: "Credencial QR" }, { id: "mis-eventos", etiqueta: "Mis eventos" }, { id: "pedidos", etiqueta: "Mis pedidos" }, { id: "horas-becarias", etiqueta: "Mis horas becarias" }, { id: "mis-favoritos", etiqueta: "Mis equipos favoritos" }, { id: "mis-equipos", etiqueta: "Mis equipos" }],
  [ROLES.PROFESOR]: [{ id: "perfil", etiqueta: "Mi perfil" }, { id: "docencia", etiqueta: "Mis grupos" }],
  [ROLES.ENTRENADOR]: [{ id: "perfil", etiqueta: "Mi perfil" }, { id: "entrenamiento", etiqueta: "Mis equipos" }],
  [ROLES.COORDINADOR]: [{ id: "perfil", etiqueta: "Mi perfil" }, { id: "gestion-eventos", etiqueta: "Gestión de eventos" }],
  [ROLES.BECARIO]: [{ id: "perfil", etiqueta: "Mi perfil" }, { id: "gestion-becas", etiqueta: "Gestión de becas" }],
  [ROLES.ADMIN]: [{ id: "perfil", etiqueta: "Mi perfil" }, { id: "administracion", etiqueta: "Administración" }],
};

export function etiquetaRol(rol) {
  return rolesDemo.find((item) => item.id === rol)?.etiqueta || "Usuario";
}
