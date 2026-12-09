import { useState } from "react";
import { useDemo } from "../data/DemoContext";
import { gruposDeProfesor } from "../data/academicDemo";

export function AcademicOverview({ seccion, sesion }) {
  const { grupos, materias, estudiantes } = useDemo();
  const [seleccion, setSeleccion] = useState("");
  const gruposAsignados = gruposDeProfesor(grupos, sesion);
  const gruposVista = gruposAsignados.filter((g) => g.id === seleccion);
  if (seccion === "Mis grupos") return <><h2>Mis grupos</h2><p>Grupos académicos demostrativos asignados.</p>{gruposAsignados.length ? gruposAsignados.map((grupo) => <button className="filter-button me-2" type="button" key={grupo.id} onClick={() => setSeleccion(grupo.id)}>{grupo.nombre}</button>) : <p>No hay grupos asignados.</p>}{gruposVista.map((grupo) => <div className="detail-panel" key={grupo.id}><h3>{grupo.nombre}</h3><p>Materia: {materias.find((m) => m.id === grupo.materiaId)?.nombre}</p><p>Alumnos: {grupo.estudianteIds.map((id) => estudiantes.find((e) => e.id === id)?.nombre).filter(Boolean).join(", ") || "Ninguno"}</p></div>)}</>;
  const materiasAsignadas = materias.filter((m) => gruposAsignados.some((g) => g.materiaId === m.id));
  return <><h2>Mis materias</h2><p>Materias y horarios demostrativos.</p>{materiasAsignadas.length ? materiasAsignadas.map((materia) => <article className="demo-message mb-3" key={materia.id}><h3>{materia.nombre}</h3><p>{materia.horario}</p><p>Grupos: {gruposAsignados.filter((g) => g.materiaId === materia.id).map((g) => g.nombre).join(", ")}</p></article>) : <p>No hay materias asignadas.</p>}</>;
}
