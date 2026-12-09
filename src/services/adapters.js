import { normalizeRole } from "./permissions.js";
import { IntegrationError } from "./errors.js";

export function adaptUser(user) {
  const rol = normalizeRole(user?.rol);
  if (!user?.id || !rol || user.activo !== true) throw new IntegrationError("INVALID_USER", "La identidad recibida no es válida o no está activa.");
  return { id: String(user.id), matricula: user.matricula, nombre: user.nombre, apellido: user.apellido, email: user.email, rol, activo: user.activo };
}
