import { useState } from "react";
import { useDemo } from "../data/DemoContext";
import { asignarProfesor } from "../data/academicDemo";

export function AcademicAssignments({ sesion }) {
  const { grupos, setGrupos, materias, usuarios } = useDemo();
  const [mensaje, setMensaje] = useState("");
  if (sesion?.rol !== "admin") return <p>Sin permiso para administrar asignaciones.</p>;
  const profesores = usuarios.filter((u) => u.rol === "profesor" && u.estado === "Activo");
  return <><h2>Asignaciones académicas</h2><p>Asignaciones compartidas de demostración; los cambios se pierden al recargar.</p>{grupos.map((grupo) => <div className="demo-form" key={grupo.id}><strong>{grupo.nombre} · {materias.find((m) => m.id === grupo.materiaId)?.nombre}</strong><label>Profesor <select value={profesores.some((u) => u.id === grupo.profesorId) ? grupo.profesorId : ""} onChange={(e) => { try { setGrupos(asignarProfesor(grupos, grupo.id, e.target.value, usuarios)); setMensaje("Asignación actualizada en memoria."); } catch (error) { setMensaje(error.message); } }}><option value="" disabled>Profesor no disponible</option>{profesores.map((profesor) => <option key={profesor.id} value={profesor.id}>{profesor.nombre}</option>)}</select></label></div>)}{!grupos.length && <p>No hay grupos registrados.</p>}{mensaje && <p role="status">{mensaje}</p>}</>;
}
