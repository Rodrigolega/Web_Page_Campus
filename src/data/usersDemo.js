import { estudiantesDemo } from "./academicDemo.js";
import { entrenadoresDemo } from "./authDemo.js";

export const usuariosDemo = [
  ...estudiantesDemo.map((e) => ({ id: e.id, nombre: e.nombre, correo: e.correo, rol: "estudiante", estado: "Activo", estudianteId: e.id })),
  { id: "profesor-demo", nombre: "Patricia Salas", correo: "patricia@campus.demo", rol: "profesor", estado: "Activo" },
  { id: "profesor-dos", nombre: "Raúl López", correo: "raul@campus.demo", rol: "profesor", estado: "Activo" },
  { id: "profesor-tres", nombre: "Elena Ruiz", correo: "elena@campus.demo", rol: "profesor", estado: "Activo" },
  ...entrenadoresDemo.map((e) => ({ id: e.id, nombre: e.nombre, correo: `${e.id}@campus.demo`, rol: "entrenador", estado: "Activo", entrenadorId: e.id })),
  { id: "coordinador-demo", nombre: "Coordinación", correo: "coordinacion@campus.demo", rol: "coordinador", estado: "Activo" },
  { id: "becario-demo", nombre: "Responsable de becas", correo: "becas@campus.demo", rol: "becario", estado: "Activo" },
  { id: "admin-demo", nombre: "Administración", correo: "admin@campus.demo", rol: "admin", estado: "Activo" },
];
export function sesionDeUsuario(usuario) {
  if (!usuario || usuario.estado !== "Activo") return null;
  return { id: usuario.id, nombre: usuario.nombre, email: usuario.correo, rol: usuario.rol, estudianteId: usuario.estudianteId || usuario.id, entrenadorId: usuario.entrenadorId || usuario.id, profesorId: usuario.id };
}
