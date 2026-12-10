import { useEffect, useState } from "react";
import { useSportsTeams } from './SportsConnection';
import { academicErrorMessage } from '../services/academicAdminForms.js';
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
  const real = useSportsTeams();
  const [saved, setSaved] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const repository = real.connection?.repository;
  const userId = real.connection?.session?.id;
  useEffect(() => {
    if (!repository || real.connection?.session?.rol !== 'estudiante') return;
    let active = true;
    repository.favorites().then((rows) => { if (active) setSaved({ userId, rows }); }).catch((failure) => { if (active) setError(academicErrorMessage(failure)); });
    return () => { active = false; };
  }, [repository, userId, real.connection?.session?.rol]);
  if (repository) {
    if (real.connection?.session?.rol !== 'estudiante') return <p>Inicia sesión como estudiante para elegir tus equipos favoritos.</p>;
    const rows = saved?.userId === userId ? saved.rows : null;
    return <><p>Equipos favoritos de tu cuenta.</p>{(error || real.error) && <p role="alert">{error || real.error}</p>}{(real.loading || !rows) && !error && <p role="status">Cargando favoritos…</p>}<div className="row g-3">{real.teams.map((equipo) => { const active = rows?.some((row) => row.equipoId === equipo.id); return <div className="col-12 col-md-6 col-xl-4" key={equipo.id}><article className="public-card"><h3>{equipo.nombre}</h3><p>{equipo.disciplina}</p><button className="secondary-button" type="button" disabled={busy || !rows} aria-pressed={Boolean(active)} onClick={async () => { setBusy(true); setError(''); try { setSaved({ userId, rows: await repository.favorite(equipo.id, !active) }); } catch (failure) { setError(academicErrorMessage(failure)); } finally { setBusy(false); } }}>{active ? 'Quitar de favoritos' : 'Agregar a favoritos'}</button></article></div>; })}</div>{!real.loading && !real.teams.length && <p>No hay equipos disponibles.</p>}<h3 className="mt-4">Partidos de mis favoritos</h3><p>El calendario real todavía no está disponible.</p></>;
  }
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

export function RealCompetitions({ repository, role = 'estudiante', teams = [] }) {
  const [torneos, setTorneos] = useState(null); const [seleccion, setSeleccion] = useState(''); const [detalle, setDetalle] = useState(null); const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ id: '', nombre: '', deporte: '', categoria: '', iniciaEn: '', terminaEn: '', sede: '', descripcion: '' });
  const canManage = ['coordinador', 'admin'].includes(role);
  async function load() { setError(''); try { const rows = await repository.competitions(); setTorneos(rows); if (!seleccion && rows[0]) setSeleccion(rows[0].torneoId); } catch (e) { setError(academicErrorMessage(e)); } }
  useEffect(() => { if (repository) load(); }, [repository]);
  useEffect(() => { if (!repository || !seleccion) return; repository.competition(seleccion).then(setDetalle).catch((e) => setError(academicErrorMessage(e))); }, [repository, seleccion]);
  useEffect(() => { const item = torneos?.find((x) => x.torneoId === seleccion); if (item) { setEditingId(item.torneoId); setForm({ ...item, iniciaEn: item.iniciaEn?.slice(0, 16), terminaEn: item.terminaEn?.slice(0, 16) }); } }, [seleccion, torneos]);
  async function save(event) { event.preventDefault(); setBusy(true); setError(''); try { const input = { ...form, iniciaEn: new Date(form.iniciaEn).toISOString(), terminaEn: new Date(form.terminaEn).toISOString(), estado: form.estado || 'BORRADOR' }; const saved = await (editingId ? repository.updateTournament({ ...input, id: editingId }) : repository.createTournament(input)); setSeleccion(saved.torneoId); await load(); } catch (e) { setError(academicErrorMessage(e)); } finally { setBusy(false); } }
  async function mutate(action) { setBusy(true); setError(''); try { await action(); await load(); if (seleccion) setDetalle(await repository.competition(seleccion)); } catch (e) { setError(academicErrorMessage(e)); } finally { setBusy(false); } }
  function startNew() { setEditingId(null); setSeleccion(''); setDetalle(null); setForm({ id: '', nombre: '', deporte: '', categoria: '', iniciaEn: '', terminaEn: '', sede: '', descripcion: '' }); setError(''); }
  function changePublication(nextState) { if (!editingId || !window.confirm(nextState === 'ACTIVO' ? 'Publicar este torneo?' : 'Retirar la publicación de este torneo?')) return; mutate(() => repository.setTournamentState(editingId, nextState)); }
  if (!repository) return null;
  return <section className="authenticated-card"><h2>Competencias deportivas</h2>{error && <p role="alert">{error}</p>}{!torneos && <p role="status">Cargando torneos…</p>}{torneos && !torneos.length && <p>No hay torneos registrados.</p>}{torneos?.length > 0 && <label>Torneo<select value={seleccion} onChange={(e) => setSeleccion(e.target.value)}>{torneos.map((t) => <option key={t.torneoId} value={t.torneoId}>{t.nombre} · {t.estado}</option>)}</select></label>}{canManage && <form className="demo-form" onSubmit={save}><h3>{editingId ? 'Editar torneo' : 'Crear torneo'}</h3>{[['id','Identificador'],['nombre','Nombre'],['deporte','Deporte'],['categoria','Categoría'],['sede','Sede']].map(([key,label]) => <label key={key}>{label}<input required={!['sede'].includes(key)} disabled={key === 'id' && Boolean(editingId)} value={form[key] || ''} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /></label>)}<label>Inicio<input type="datetime-local" required value={form.iniciaEn || ''} onChange={(e) => setForm({ ...form, iniciaEn: e.target.value })} /></label><label>Fin<input type="datetime-local" required value={form.terminaEn || ''} onChange={(e) => setForm({ ...form, terminaEn: e.target.value })} /></label><label>Descripción<textarea value={form.descripcion || ''} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} /></label><button disabled={busy} className="secondary-button">Guardar torneo</button></form>}{detalle && <>{canManage && <div><strong>Estado: {detalle.estado}</strong>{detalle.estado === "BORRADOR" && <button type="button" disabled={busy} className="secondary-button" onClick={() => changePublication("ACTIVO")}>Publicar torneo</button>}{detalle.estado === "ACTIVO" && <button type="button" disabled={busy} className="secondary-button" onClick={() => changePublication("BORRADOR")}>Retirar publicación</button>}</div>}<p>{detalle.deporte} · {detalle.categoria} · {detalle.sede} · {detalle.estado}</p><h3>Participantes</h3>{detalle.participantes?.length ? detalle.participantes.map((p) => <p key={p.id}>{teams.find((t) => t.id === p.equipoId)?.nombre || p.equipoId} {canManage && <button type="button" disabled={busy} onClick={() => mutate(() => repository.removeTournamentTeam(detalle.torneoId, p.equipoId))}>Retirar</button>}</p>) : <p>No hay equipos participantes.</p>}{canManage && <form onSubmit={(e) => { e.preventDefault(); const teamId = new FormData(e.currentTarget).get('equipoId'); mutate(() => repository.addTournamentTeam(detalle.torneoId, teamId)); }}><label>Agregar equipo<select name="equipoId" required><option value="">Selecciona equipo</option>{teams.filter((t) => !detalle.participantes?.some((p) => p.equipoId === t.id)).map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}</select></label><button disabled={busy} className="secondary-button">Agregar participante</button></form>}<h3>Calendario y resultados</h3>{detalle.partidos?.length ? detalle.partidos.map((p) => <p key={p.partidoId}>{p.iniciaEn?.slice(0, 16)} · {p.equipoLocalId} vs {p.equipoVisitanteId} · {p.estado}{p.marcadorLocal !== null ? ` · ${p.marcadorLocal}-${p.marcadorVisitante}` : ''}{(canManage || role === 'entrenador') && p.estado !== 'CANCELADO' && <button type="button" onClick={() => { const local = window.prompt('Marcador local'); const visitante = window.prompt('Marcador visitante'); if (local !== null && visitante !== null) mutate(() => repository.recordResult({ partidoId: p.partidoId, marcadorLocal: Number(local), marcadorVisitante: Number(visitante) })); }}>Resultado</button>}</p>) : <p>No hay partidos programados.</p>}</>}</section>;
}
