import { useEffect, useState } from "react";

export function RealAcademic({ repository }) {
  const [result, setResult] = useState({ status: "loading" });
  useEffect(() => {
    let active = true;
    repository.studentOverview().then((data) => { if (active) setResult({ status: "ready", data }); }).catch((error) => { if (active) setResult({ status: error.code === "FORBIDDEN" ? "forbidden" : "error" }); });
    return () => { active = false; };
  }, [repository]);
  if (result.status === "loading") return <section className="authenticated-card"><p role="status">Cargando información académica…</p></section>;
  if (result.status !== "ready") return <section className="authenticated-card"><p role="alert">{result.status === "forbidden" ? "No tienes permiso para consultar esta información." : "No fue posible consultar tu información académica."}</p></section>;
  const { inscripciones, asignaciones, materias, periodos, horarios, asistencias } = result.data;
  return <section className="authenticated-card"><h2>Materias e historial académico</h2>{inscripciones.length === 0 && <p>No hay inscripciones registradas.</p>}<div className="data-table">{inscripciones.map((item) => { const asignacion = asignaciones.find((a) => a.id === item.asignacionMateriaId); const materia = materias.find((m) => m.id === asignacion?.materiaId); const periodo = periodos.find((p) => p.id === asignacion?.periodoId); return <div key={item.id}><strong>{materia?.nombre ?? "Materia no disponible"}</strong><span>{periodo?.nombre ?? "Periodo no disponible"} · Grupo {asignacion?.grupo ?? "—"} · {item.estado}</span>{asistencias.filter((a) => a.inscripcionId === item.id).map((a) => <span key={a.id}>{a.fecha} · {a.estado}</span>)}</div>; })}</div><h2>Horario</h2>{horarios.length === 0 ? <p>No hay sesiones de horario registradas.</p> : <div className="data-table">{horarios.map((h) => <div key={h.id}><strong>{h.materia ?? "Materia no disponible"}</strong><span>{h.dia} {h.horaInicio}–{h.horaFin}</span><span>{h.aula ?? "Aula no indicada"}</span></div>)}</div>}</section>;
}
