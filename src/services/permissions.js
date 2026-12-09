const roles = new Set(["ESTUDIANTE", "PROFESOR", "ENTRENADOR", "COORDINADOR", "ADMIN"]);
const permissions = new Set(["ACADEMICO", "DEPORTES"]);

export function normalizeRole(role) {
  const normalized = typeof role === "string" ? role.trim().toUpperCase() : "";
  return roles.has(normalized) ? normalized.toLowerCase() : null;
}

export function normalizePermissions(values) {
  if (!Array.isArray(values)) throw new TypeError("La lista de permisos no es válida.");
  return [...new Set(values.filter((value) => typeof value === "string").map((value) => value.trim().toUpperCase()).filter((value) => permissions.has(value)))];
}
