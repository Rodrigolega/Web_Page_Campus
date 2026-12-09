import { useState } from "react";
import { useDemo } from "../data/DemoContext";
import { filtrarPartidos, partidosFavoritos, resultadoFinal } from "../data/sportsDemo";
import { permiteDeporte } from "../data/authDemo";
import { esEntrenadorEquipo, equipoPublico, partidoPublico } from "../data/sportsAdmin";
import { partidoTemporal } from "../data/eventTime";

export function MatchList({ partidos, equipos, resultados }) {
  if (!partidos.length) return <p className="empty-state">No hay partidos demostrativos para mostrar.</p>;
  return <div className="row g-3">{partidos.map((partido) => {
    const local = equipos.find((e) => e.id === partido.localId);
    const visitante = equipos.find((e) => e.id === partido.visitanteId);
    const resultado = resultadoFinal(partido, resultados);
    return <div className="col-12 col-md-6 col-xl-4" key={partido.id}><article className="public-card h-100"><p className="category-pill">{partido.disciplina} · {partidoTemporal(partido)}</p><h3>{local?.nombre || "Equipo no disponible"} vs. {visitante?.nombre || "Equipo no disponible"}</h3><p>{new Date(partido.fechaHora).toLocaleString("es-MX", { timeZone: "America/Chihuahua", dateStyle: "medium", timeStyle: "short" })} · Hora de Chihuahua</p><p>{partido.lugar}</p>{partido.estado === "finalizado" && <p><strong>{resultado ? `${resultado.local} – ${resultado.visitante}` : "Resultado pendiente"}</strong></p>}<small>Partido y marcador demostrativos</small></article></div>;
  })}</div>;
}

export function SportsMatches({ modo = "partidos", sesion, asignados = false }) {
  const { partidos, equipos, resultados, favoritos, ahora, torneos } = useDemo();
  const [disciplina, setDisciplina] = useState(""); const [equipoId, setEquipoId] = useState("");
  const equiposDisponibles = asignados ? equipos.filter((e) => sesion?.rol === "entrenador" && esEntrenadorEquipo(e, sesion.entrenadorId)) : equipos.filter(equipoPublico);
  let lista = modo === "favoritos" ? partidosFavoritos(partidos, favoritos, sesion?.estudianteId) : partidos;
  if (!asignados) lista = lista.filter((p) => partidoPublico(p, equipos, torneos));
  if (asignados) { const ids = new Set(equiposDisponibles.map((e) => e.id)); lista = lista.filter((p) => ids.has(p.localId) || ids.has(p.visitanteId)); }
  if (modo === "partidos") lista = lista.filter((p) => ["próximo", "en curso"].includes(partidoTemporal(p, ahora)));
  if (modo === "favoritos") lista = lista.filter((p) => p.estado === "finalizado" ? Boolean(resultadoFinal(p, resultados)) : p.estado === "programado" && ["próximo", "en curso"].includes(partidoTemporal(p, ahora)));
  lista = filtrarPartidos(lista, { equipoId, disciplina, ...(modo === "resultados" ? { estado: "finalizado" } : modo === "partidos" ? { estado: "programado" } : {}) }).slice().sort((a, b) => modo === "resultados" ? b.fechaHora.localeCompare(a.fechaHora) : a.fechaHora.localeCompare(b.fechaHora));
  return <><div className="filter-row"><label>Disciplina <select className="form-select" value={disciplina} onChange={(e) => setDisciplina(e.target.value)}><option value="">Todas</option>{[...new Set(equiposDisponibles.map((e) => e.disciplina))].map((d) => <option key={d}>{d}</option>)}</select></label><label>Equipo <select className="form-select" value={equipoId} onChange={(e) => setEquipoId(e.target.value)}><option value="">Todos</option>{equiposDisponibles.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}</select></label></div><MatchList partidos={lista} equipos={equipos} resultados={resultados} /></>;
}

export function FavoriteTeams({ sesion }) {
  const { equipos, favoritos, cambiarFavorito } = useDemo();
  if (!permiteDeporte(sesion?.rol, "favoritos")) return <p>Inicia sesión como estudiante para elegir tus equipos favoritos.</p>;
  const seleccionados = favoritos.filter((f) => f.estudianteId === sesion.estudianteId);
  return <><p>Elige tus equipos favoritos. Los cambios son demostrativos y se pierden al recargar.</p><div className="row g-3">{equipos.filter(equipoPublico).map((equipo) => { const activo = seleccionados.some((f) => f.equipoId === equipo.id); return <div className="col-12 col-md-6 col-xl-4" key={equipo.id}><article className="public-card"><h3>{equipo.nombre}</h3><p>{equipo.disciplina}</p><button type="button" className="secondary-button" aria-pressed={activo} onClick={() => cambiarFavorito(sesion, equipo.id, !activo)}>{activo ? "Quitar de favoritos" : "Agregar a favoritos"}</button></article></div>; })}</div><h3 className="mt-4">Partidos de mis favoritos</h3>{seleccionados.length ? <SportsMatches modo="favoritos" sesion={sesion} /> : <p>Aún no has elegido equipos favoritos.</p>}</>;
}

export function SportsResultsManager({ sesion }) {
  const { partidos, equipos, resultados, registrarResultado } = useDemo(); const [mensaje, setMensaje] = useState("");
  if (!permiteDeporte(sesion?.rol, "gestionar_resultados")) return <p>No tienes acceso a la gestión demostrativa de resultados.</p>;
  const finalizados = filtrarPartidos(partidos, { estado: "finalizado" });
  return <><h2>Resultados deportivos</h2><p>Consulta el calendario y registra resultados finales demostrativos. Los cambios se pierden al recargar.</p><h3>Calendario de partidos programados</h3><SportsMatches /><h3 className="mt-4">Resultados de partidos finalizados</h3>{!finalizados.length && <p>No hay partidos finalizados.</p>}{finalizados.map((p) => { const r = resultadoFinal(p, resultados); return <form className="demo-form" key={p.id} onSubmit={(e) => { e.preventDefault(); const datos = new FormData(e.currentTarget); const local = datos.get("local"); const visitante = datos.get("visitante"); if (local === "" || visitante === "" || !registrarResultado(sesion, p.id, Number(local), Number(visitante))) { setMensaje("Error: introduce marcadores enteros no negativos para un partido finalizado."); return; } setMensaje("Resultado demostrativo actualizado en memoria."); }}><strong>{equipos.find((e) => e.id === p.localId)?.nombre} vs. {equipos.find((e) => e.id === p.visitanteId)?.nombre}</strong><label>Marcador local <input name="local" type="number" min="0" step="1" defaultValue={r?.local ?? ""} required /></label><label>Marcador visitante <input name="visitante" type="number" min="0" step="1" defaultValue={r?.visitante ?? ""} required /></label><button className="secondary-button">Guardar resultado</button></form>; })}{mensaje && <p className="demo-feedback" role="status">{mensaje}</p>}</>;
}
