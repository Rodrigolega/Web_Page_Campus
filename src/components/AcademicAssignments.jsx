import { useEffect, useRef, useState } from "react";
import { useDemo } from "../data/DemoContext";
import { asignarProfesor } from "../data/academicDemo";
import { AcademicCatalogs } from './AcademicCatalogs';
import { academicErrorMessage } from '../services/academicAdminForms.js';

export function AcademicAssignments(props) {
  const [revision, setRevision] = useState(0);
  return <><Assignments {...props} revision={revision} />{props.realAcademic && props.sesion?.rol === 'admin' && <AcademicCatalogs repository={props.realAcademic} onSaved={() => setRevision((value) => value + 1)} />}</>;
}

function Assignments({ sesion, realAcademic, revision }) {
  const { grupos, setGrupos, materias, usuarios } = useDemo();
  const [mensaje, setMensaje] = useState("");
  const [real, setReal] = useState(null);
  const [busy, setBusy] = useState(false);
  const lifecycle = useRef(null);
  useEffect(() => {
    if (!realAcademic) return undefined;
    const ticket = { active: true, saving: false };
    lifecycle.current = ticket;
    realAcademic.adminAssignments().then((data) => { if (ticket.active) { setReal({ repository: realAcademic, data }); setBusy(false); } }).catch((error) => { if (ticket.active) setMensaje(academicErrorMessage(error)); });
    return () => { ticket.active = false; };
  }, [realAcademic, revision]);
  const records = real && real.repository === realAcademic ? real.data : null;
  async function changeTeacher(groupId, teacherId) {
    const ticket = lifecycle.current;
    if (!ticket?.active || ticket.saving) return;
    ticket.saving = true; setBusy(true); setMensaje('');
    let saved = false;
    try {
      await realAcademic.changeTeacher(groupId, teacherId); saved = true;
      const data = await realAcademic.adminAssignments();
      if (ticket.active) { setReal({ repository: realAcademic, data }); setMensaje('Asignación actualizada.'); }
    } catch (error) {
      if (ticket.active) setMensaje(`${saved ? 'Se guardó, pero no se pudo recargar. ' : ''}${academicErrorMessage(error)}`);
    } finally { ticket.saving = false; if (ticket.active) setBusy(false); }
  }
  if (sesion?.rol !== "admin") return <p>Sin permiso para administrar asignaciones.</p>;
  if (realAcademic) return <><h2>Asignaciones académicas</h2>{!records && !mensaje && <p role="status">Cargando asignaciones…</p>}{records && !records.asignaciones.length && <p>No hay grupos registrados.</p>}{records?.asignaciones.map((grupo) => <div className="demo-form" key={grupo.id}><strong>{grupo.grupo} · {records.materias.find((m) => m.id === grupo.materiaId)?.nombre ?? "Materia no disponible"}</strong><label>Profesor <select value={records.profesores.some((u) => u.id === grupo.profesorId) ? grupo.profesorId : ""} disabled={busy} onChange={(event) => changeTeacher(grupo.id, event.target.value)}><option value="" disabled>Profesor no disponible</option>{records.profesores.map((profesor) => <option key={profesor.id} value={profesor.id}>{profesor.nombre}</option>)}</select></label></div>)}{mensaje && <p role="status">{mensaje}</p>}</>;
  const profesores = usuarios.filter((u) => u.rol === "profesor" && u.estado === "Activo");
  return <><h2>Asignaciones académicas</h2><p>Asignaciones compartidas de demostración; los cambios se pierden al recargar.</p>{grupos.map((grupo) => <div className="demo-form" key={grupo.id}><strong>{grupo.nombre} · {materias.find((m) => m.id === grupo.materiaId)?.nombre}</strong><label>Profesor <select value={profesores.some((u) => u.id === grupo.profesorId) ? grupo.profesorId : ""} onChange={(e) => { try { setGrupos(asignarProfesor(grupos, grupo.id, e.target.value, usuarios)); setMensaje("Asignación actualizada en memoria."); } catch (error) { setMensaje(error.message); } }}><option value="" disabled>Profesor no disponible</option>{profesores.map((profesor) => <option key={profesor.id} value={profesor.id}>{profesor.nombre}</option>)}</select></label></div>)}{!grupos.length && <p>No hay grupos registrados.</p>}{mensaje && <p role="status">{mensaje}</p>}</>;
}
