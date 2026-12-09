import { useState } from "react";
import { useDemo } from "../data/DemoContext";
import { gruposDeProfesor } from "../data/academicDemo";
import { useTeacherAcademic } from "./useTeacherAcademic";

export function AcademicOverview({ seccion, sesion, realAcademic }) {
  const { grupos, materias, estudiantes } = useDemo();
  const [seleccion, setSeleccion] = useState("");
  const real = useTeacherAcademic(realAcademic);
  if (realAcademic) {
    if (real.error && !real.catalog) return <p role="alert">{real.error}</p>;
    if (!real.catalog) return <p role="status">Cargando grupos…</p>;
    const { asignaciones, materias: catalogo } = real.catalog;
    const titulo = seccion === "Mis grupos" ? "Mis grupos" : "Mis materias";
    return <>{real.error && <p role="alert">{real.error}</p>}<h2>{titulo}</h2>{!asignaciones.length && <p>No hay grupos asignados.</p>}{seccion === "Mis grupos" ? <>{asignaciones.map((grupo) => <button className="filter-button me-2" type="button" key={grupo.id} onClick={() => real.select(grupo.id)}>{grupo.grupo}</button>)}{real.groupId && !real.roster && !real.error && <p role="status">Cargando alumnos…</p>}{real.roster && <div className="detail-panel"><h3>{asignaciones.find((g) => g.id === real.groupId)?.grupo}</h3><p>Materia: {catalogo.find((m) => m.id === asignaciones.find((g) => g.id === real.groupId)?.materiaId)?.nombre ?? "No disponible"}</p><p>Alumnos: {real.roster.rows.map((row) => row.identidad?.nombre ?? "Identidad no disponible").join(", ") || "Ninguno"}</p></div>}</> : catalogo.filter((m) => asignaciones.some((g) => g.materiaId === m.id)).map((materia) => <article className="demo-message mb-3" key={materia.id}><h3>{materia.nombre}</h3><p>Grupos: {asignaciones.filter((g) => g.materiaId === materia.id).map((g) => g.grupo).join(", ")}</p></article>)}</>;
  }
  const gruposAsignados = gruposDeProfesor(grupos, sesion);
  const gruposVista = gruposAsignados.filter((g) => g.id === seleccion);
  if (seccion === "Mis grupos") return <><h2>Mis grupos</h2><p>Grupos académicos demostrativos asignados.</p>{gruposAsignados.length ? gruposAsignados.map((grupo) => <button className="filter-button me-2" type="button" key={grupo.id} onClick={() => setSeleccion(grupo.id)}>{grupo.nombre}</button>) : <p>No hay grupos asignados.</p>}{gruposVista.map((grupo) => <div className="detail-panel" key={grupo.id}><h3>{grupo.nombre}</h3><p>Materia: {materias.find((m) => m.id === grupo.materiaId)?.nombre}</p><p>Alumnos: {grupo.estudianteIds.map((id) => estudiantes.find((e) => e.id === id)?.nombre).filter(Boolean).join(", ") || "Ninguno"}</p></div>)}</>;
  const materiasAsignadas = materias.filter((m) => gruposAsignados.some((g) => g.materiaId === m.id));
  return <><h2>Mis materias</h2><p>Materias y horarios demostrativos.</p>{materiasAsignadas.length ? materiasAsignadas.map((materia) => <article className="demo-message mb-3" key={materia.id}><h3>{materia.nombre}</h3><p>{materia.horario}</p><p>Grupos: {gruposAsignados.filter((g) => g.materiaId === materia.id).map((g) => g.nombre).join(", ")}</p></article>) : <p>No hay materias asignadas.</p>}</>;
}
