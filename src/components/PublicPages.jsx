import { useSportsCompetitions, useSportsTeams } from "./SportsConnection";
import { useEffect, useMemo, useState } from "react";
import { accesosRapidosDemo } from "../data/publicContent";
import { noticiasPublicas, noticiasDestacadas } from "../data/editorialDemo";
import { useDemo } from "../data/DemoContext";
import { CategoryFilters, ClearFiltersButton, DetailPanel, EmptyState, SectionHeader } from "./PublicComponents";
import { FavoriteTeams, MatchList, SportsMatches } from "./Sports";
import { Opportunities } from "./Opportunities";
import { partidosFavoritos } from "../data/sportsDemo";
import { cambiarInscripcion } from "../data/opportunitiesDemo";
import { eventosVigentes, partidoTemporal } from "../data/eventTime";
import { PublicTournaments } from "./SportsAdmin";
import { torneosEquipo, equipoPublico, partidoPublico, torneoPublico, partidosEquipo } from "../data/sportsAdmin";
import { EventImage } from "./EventImage";

function NewsImage({ noticia, onFailure }) {
  const [fallida, setFallida] = useState("");
  return noticia.imagen && fallida !== noticia.imagen ? <img className="news-image" src={noticia.imagen} alt={`Imagen ilustrativa: ${noticia.titulo}`} loading="lazy" onError={() => { setFallida(noticia.imagen); onFailure?.(noticia.imagen); }} /> : null;
}
function fechaNoticia(noticia) { return noticia.fechaNoticia ? new Date(`${noticia.fechaNoticia}T12:00:00Z`).toLocaleDateString("es-MX", { timeZone: "UTC" }) : noticia.fechaPublicacion ? new Date(noticia.fechaPublicacion).toLocaleDateString("es-MX", { timeZone: "America/Chihuahua" }) : noticia.fecha || ""; }
export function NewsCard({ noticia, onSelect }) {
  const [fallida, setFallida] = useState("");
  const conImagen = Boolean(noticia.imagen && noticia.imagen !== fallida);
  return <article className={`public-card h-100 news-card ${conImagen ? "news-card--image" : "news-card--text"}`}><NewsImage key={noticia.id} noticia={noticia} onFailure={setFallida} /><p className="category-pill">{noticia.categoria}</p><p className="card-date">{fechaNoticia(noticia)} Â· Demostrativo</p><h2>{noticia.titulo}</h2><p>{noticia.resumen}</p><button type="button" className="text-button" onClick={() => onSelect(noticia.id)}>Leer noticia</button></article>;
}
export function NewsDetail({ noticia, onClose }) {
  return <DetailPanel item={noticia} titulo={noticia?.titulo} onClose={onClose}>{noticia && <><NewsImage key={noticia.id} noticia={noticia} /><p className="card-meta">{fechaNoticia(noticia)} Â· {noticia.categoria}{noticia.autor && ` Â· ${noticia.autor} (${noticia.rolAutor})`}</p><p className="news-content">{noticia.contenido}</p></>}</DetailPanel>;
}

function EventCard({ evento, onSelect }) {
  return <article className="public-card h-100"><EventImage categoria={evento.categoria} /><div className="event-date-box"><strong>{evento.fecha}</strong><span>{evento.hora}</span></div><p className="category-pill">{evento.categoria}</p><h2>{evento.titulo}</h2><p>{evento.descripcion}</p><button type="button" className="text-button" onClick={() => onSelect(evento)}>Ver evento</button></article>;
}

function TeamCard({ equipo, onSelect }) {
  return <article className="public-card h-100"><p className="category-pill">{equipo.disciplina}</p><h2>{equipo.nombre}</h2><p>{equipo.descripcion}</p><p className="card-meta">{equipo.horario}</p><button type="button" className="text-button" onClick={() => onSelect(equipo)}>Conocer equipo</button></article>;
}

function Grid({ items, renderCard }) {
  return <div className="row g-3">{items.map((item) => <div className="col-12 col-md-6 col-xl-4" key={item.id}>{renderCard(item)}</div>)}</div>;
}

export function HomePage({ onNavigate, sesion }) {
  const { eventos, partidos, equipos, resultados, favoritos, ahora, torneos, noticias } = useDemo(); const eventosDemo = eventosVigentes(eventos, ahora).map((e) => ({ ...e, titulo: e.nombre }));
  const partidosPublicos = partidos.filter((p) => partidoPublico(p, equipos, torneos));
  const partidosSeleccion = sesion?.rol === "estudiante" ? partidosFavoritos(partidosPublicos, favoritos, sesion.estudianteId) : partidosPublicos;
  const [noticiaActiva, setNoticiaActiva] = useState(null);
  const [eventoActivo, setEventoActivo] = useState(null);
  const destacadas = noticiasDestacadas(noticias);
  const noticiaSeleccionada = noticiasPublicas(noticias).find((n) => n.id === noticiaActiva);
  return <section className="main-dashboard">
    <div className="welcome-banner"><div><p className="eyebrow">PORTAL UNIVERSITARIO</p><h1>Todo tu campus, en un solo lugar</h1><p>InformaciÃ³n, actividades y recursos para acompaÃ±ar tu experiencia universitaria.</p></div><button type="button" className="primary-button" onClick={() => onNavigate("eventos")}>Explorar eventos</button></div>
    <Opportunities sesion={sesion} onNavigate={onNavigate} />
    <section className="dashboard-section"><div className="section-heading"><div><p className="eyebrow">ACCESOS RÃPIDOS</p><h2>Servicios para estudiantes</h2></div></div><div className="row g-3">{accesosRapidosDemo.map((acceso) => <div className="col-12 col-sm-6 col-xl-3" key={acceso.id}><article className="quick-access"><h3>{acceso.titulo}</h3><p>{acceso.texto}</p><small>Acceso demostrativo</small></article></div>)}</div></section>
    <section className="dashboard-section"><div className="section-heading"><div><p className="eyebrow">DEMO</p><h2>Noticias destacadas</h2></div><button type="button" className="section-link" onClick={() => onNavigate("noticias")}>Ver noticias</button></div>{destacadas.length ? <Grid items={destacadas.slice(0, 3)} renderCard={(item) => <NewsCard noticia={item} onSelect={setNoticiaActiva} />} /> : <p>No hay noticias destacadas publicadas.</p>}</section>
    <section className="dashboard-section"><div className="section-heading"><div><p className="eyebrow">AGENDA Â· HORA DE CHIHUAHUA</p><h2>PrÃ³ximos eventos</h2></div><button type="button" className="section-link" onClick={() => onNavigate("eventos")}>Ver agenda</button></div>{eventosDemo.length ? <Grid items={eventosDemo.slice(0, 3)} renderCard={(item) => <EventCard evento={item} onSelect={setEventoActivo} />} /> : <p>No hay eventos publicados prÃ³ximos.</p>}</section>
    <section className="dashboard-section"><div className="section-heading"><div><p className="eyebrow">DEPORTES Â· DEMO</p><h2>{sesion?.rol === "estudiante" ? "Partidos de tus favoritos" : "PrÃ³ximos partidos destacados"}</h2></div><button type="button" className="section-link" onClick={() => onNavigate("deportes")}>Ver deportes</button></div><MatchList partidos={(sesion?.rol === "estudiante" && !partidosSeleccion.length ? partidosPublicos : partidosSeleccion).filter((p) => p.estado === "programado" && ["prÃ³ximo", "en curso"].includes(partidoTemporal(p, ahora))).slice().sort((a, b) => Date.parse(a.fechaHora) - Date.parse(b.fechaHora)).slice(0, 3)} equipos={equipos} resultados={resultados} />{sesion?.rol === "estudiante" && !partidosSeleccion.length && <p>SelecciÃ³n general: aÃºn no hay partidos de tus favoritos.</p>}</section>
    <section className="dashboard-section"><div className="section-heading"><div><p className="eyebrow">DEPORTES Â· DEMO</p><h2>{sesion?.rol === "estudiante" ? "Resultados de tus favoritos" : "Resultados recientes"}</h2></div></div><MatchList partidos={(sesion?.rol === "estudiante" ? partidosSeleccion : partidosPublicos).filter((p) => p.estado === "finalizado").slice(0, 3)} equipos={equipos} resultados={resultados} /></section>
    <RealTournamentsHome onNavigate={onNavigate} /><section className="dashboard-section campus-info"><div><p className="eyebrow">VIDA EN EL CAMPUS</p><h2>Actividades, equipos y espacios</h2><p>Explora opciones demostrativas para participar, entrenar y conectar con tu comunidad.</p></div><button type="button" className="primary-button" onClick={() => onNavigate("deportes")}>Conocer equipos</button></section>
    <NewsDetail noticia={noticiaSeleccionada} onClose={() => setNoticiaActiva(null)} />
    <DetailPanel item={eventoActivo} titulo={eventoActivo?.titulo} onClose={() => setEventoActivo(null)}>{eventoActivo && <EventImage categoria={eventoActivo.categoria} />}<p><strong>Lugar:</strong> {eventoActivo?.lugar}</p><p>{eventoActivo?.descripcion}</p><button type="button" className="primary-button" onClick={() => onNavigate("eventos")}>Consultar eventos</button></DetailPanel>
  </section>;
}

function usePublicNews(repository) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    setItems(null); setError("");
    repository.publicNews().then((rows) => { if (live) setItems(rows); }).catch((cause) => { if (live) setError(cause.message); });
    return () => { live = false; };
  }, [repository]);
  return { items, error };
}

function RealNewsCard({ noticia, onSelect }) {
  return <article className="public-card h-100 news-card"><NewsImage noticia={noticia} /><p className="category-pill">{noticia.categoria}</p><p className="card-date">{fechaNoticia(noticia)}</p><h2>{noticia.titulo}</h2><p>{noticia.resumen}</p><button type="button" className="text-button" onClick={() => onSelect(noticia.id)}>Leer noticia</button></article>;
}

function RealActivities({ repository, onNavigate }) {
  const [items, setItems] = useState(null); const [error, setError] = useState("");
  useEffect(() => { let live = true; repository?.publicActivities().then((rows) => live && setItems(rows)).catch((e) => live && setError(e.message)); return () => { live = false; }; }, [repository]);
  if (!repository) return null;
  return <section className="dashboard-section"><div className="section-heading"><div><p className="eyebrow">VIDA EN EL CAMPUS</p><h2>Próximas actividades</h2></div><button type="button" className="section-link" onClick={() => onNavigate("eventos")}>Ver actividades</button></div>{error && <p role="alert">{error}</p>}{!items && !error && <p role="status">Cargando actividadesâ€¦</p>}{items && !items.length && <EmptyState>No hay actividades publicadas.</EmptyState>}{items?.slice(0, 3).map((item) => <article className="public-card" key={item.id}><p className="category-pill">{item.categoria}</p><h3>{item.titulo}</h3><p>{item.descripcion}</p><p>{item.fechaInicio} – {item.fechaFin}</p><p>{item.otorgaHorasBecarias ? `${item.horasBecarias} horas becarias` : "No otorga horas becarias"}</p></article>)}</section>;
}

export function RealHomePage({ onNavigate, repository, activitiesRepository }) {
  const { items, error } = usePublicNews(repository);
  const [active, setActive] = useState(null);
  const destacados = (items || []).filter((item) => item.destacada).concat((items || []).filter((item) => !item.destacada)).slice(0, 3);
  const selected = (items || []).find((item) => item.id === active);
  return <section className="main-dashboard"><div className="welcome-banner"><div><p className="eyebrow">PORTAL UNIVERSITARIO</p><h1>Todo tu campus, en un solo lugar</h1><p>InformaciÃ³n, actividades y recursos para acompaÃ±ar tu experiencia universitaria.</p></div><button type="button" className="primary-button" onClick={() => onNavigate("eventos")}>Explorar eventos</button></div><section className="dashboard-section"><div className="section-heading"><div><p className="eyebrow">INFORMACIÃ“N INSTITUCIONAL</p><h2>Noticias destacadas</h2></div><button type="button" className="section-link" onClick={() => onNavigate("noticias")}>Ver noticias</button></div>{error && <p role="alert">{error}</p>}{!items && !error && <p role="status">Cargando noticiasâ€¦</p>}{items && !destacados.length && <EmptyState>No hay noticias publicadas.</EmptyState>}{destacados.length > 0 && <Grid items={destacados} renderCard={(item) => <RealNewsCard noticia={item} onSelect={setActive} />} />}</section><RealActivities repository={activitiesRepository} onNavigate={onNavigate} /><RealTournamentsHome onNavigate={onNavigate} /><section className="dashboard-section campus-info"><div><p className="eyebrow">VIDA EN EL CAMPUS</p><h2>Servicios y comunidad universitaria</h2><p>Consulta las noticias institucionales y explora las actividades disponibles.</p></div><button type="button" className="primary-button" onClick={() => onNavigate("noticias")}>Conocer novedades</button></section><NewsDetail noticia={selected} onClose={() => setActive(null)} /></section>;
}

function RealTournamentsHome({ onNavigate }) { const { competitions, loading, error } = useSportsCompetitions(); const publicRows = competitions.filter((item) => !["BORRADOR", "ARCHIVADO", "CANCELADO"].includes(String(item.estado).toUpperCase())).slice(0, 3); return <section className="dashboard-section"><div className="section-heading"><div><p className="eyebrow">DEPORTE UNIVERSITARIO</p><h2>Próximos torneos</h2></div><button type="button" className="section-link" onClick={() => onNavigate("deportes")}>Ver torneos</button></div>{loading && <p role="status">Cargando torneos…</p>}{error && <p role="alert">{error}</p>}{!loading && !error && !publicRows.length && <EmptyState>No hay torneos publicados.</EmptyState>}{publicRows.map((item) => <article className="public-card" key={item.torneoId}><p className="category-pill">{item.deporte} · {item.estado}</p><h3>{item.nombre}</h3><p>{item.categoria} · {item.sede}</p><p>{item.iniciaEn} – {item.terminaEn}</p></article>)}</section>; }

export function RealNewsPage({ repository }) {
  const { items, error } = usePublicNews(repository);
  const [category, setCategory] = useState("Todas"); const [search, setSearch] = useState(""); const [active, setActive] = useState(null);
  const categories = ["Todas", ...new Set((items || []).map((item) => item.categoria))];
  const term = search.trim().toLocaleLowerCase("es-MX");
  const visible = (items || []).filter((item) => (category === "Todas" || item.categoria === category) && (!term || `${item.titulo} ${item.resumen} ${item.contenido}`.toLocaleLowerCase("es-MX").includes(term)));
  const selected = (items || []).find((item) => item.id === active);
  return <section className="content-panel"><SectionHeader titulo="Noticias" descripcion="Novedades y avisos de la comunidad universitaria." />{error && <p role="alert">{error}</p>}{!items && !error && <p role="status">Cargando noticiasâ€¦</p>}<input className="search-input" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar noticias" aria-label="Buscar noticias" /><CategoryFilters categorias={categories} valor={category} onChange={setCategory} />{items && !visible.length && <EmptyState>No hay noticias publicadas que coincidan con los filtros.</EmptyState>}<Grid items={visible} renderCard={(item) => <RealNewsCard noticia={item} onSelect={setActive} />} /><NewsDetail noticia={selected} onClose={() => setActive(null)} /></section>;
}

export function NewsPage() {
  const { eventos, ahora, noticias: compartidas } = useDemo();
  const [busqueda, setBusqueda] = useState(""); const [categoria, setCategoria] = useState("Todas"); const [activa, setActiva] = useState(null);
  const avisos = [...noticiasPublicas(compartidas), ...eventosVigentes(eventos, ahora).map((e) => ({ id: `evento-${e.id}`, titulo: e.nombre, resumen: e.descripcion || "Evento universitario demostrativo.", contenido: `${e.descripcion || "Evento universitario"} Â· ${e.fecha} ${e.hora || ""} Â· ${e.lugar}`, categoria: e.categoria, fecha: e.fecha }))];
  const categorias = ["Todas", ...new Set(avisos.map((item) => item.categoria))];
  const noticias = avisos.filter((item) => (categoria === "Todas" || item.categoria === categoria) && `${item.titulo} ${item.resumen}`.toLocaleLowerCase("es-MX").includes(busqueda.toLocaleLowerCase("es-MX")));
  const noticiaActual = avisos.find((item) => item.id === activa);
  return <section className="content-panel"><SectionHeader titulo="Noticias" descripcion="Novedades y avisos demostrativos de la comunidad universitaria." /><input className="search-input" type="search" value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Buscar noticias" aria-label="Buscar noticias" /><CategoryFilters categorias={categorias} valor={categoria} onChange={setCategoria} /><Grid items={noticias} renderCard={(item) => <NewsCard noticia={item} onSelect={setActiva} />} />{noticias.length === 0 && <EmptyState>No hay noticias demostrativas que coincidan con tu bÃºsqueda.</EmptyState>}<NewsDetail noticia={noticiaActual} onClose={() => setActiva(null)} /></section>;
}

function RealCompetitionsPublic({ vista, teams }) {
  const { competitions, matches, loading, error } = useSportsCompetitions();
  if (loading) return <p role="status">Cargando información deportiva…</p>;
  if (error) return <p role="alert">{error}</p>;
  if (vista === "torneos") return competitions.length ? <div className="row g-3">{competitions.map((item) => <article className="col-12 col-md-6" key={item.torneoId}><div className="public-card"><h2>{item.nombre}</h2><p>{item.deporte} · {item.categoria} · {item.estado}</p><p>{item.sede} · {item.iniciaEn} – {item.terminaEn}</p><p>{item.descripcion}</p></div></article>)}</div> : <EmptyState>No hay torneos registrados.</EmptyState>;
  const rows = vista === "resultados" ? matches.filter((item) => item.marcadorLocal !== null && item.marcadorVisitante !== null) : matches;
  return rows.length ? <div className="row g-3">{rows.map((item) => <article className="col-12 col-md-6" key={item.partidoId}><div className="public-card"><h3>{teams.find((team) => team.id === item.equipoLocalId)?.nombre || item.equipoLocalId} vs {teams.find((team) => team.id === item.equipoVisitanteId)?.nombre || item.equipoVisitanteId}</h3><p>{item.iniciaEn} · {item.sede} · {item.estado}</p>{item.marcadorLocal !== null && <p>Resultado: {item.marcadorLocal} – {item.marcadorVisitante}</p>}</div></article>)}</div> : <EmptyState>{vista === "resultados" ? "No hay resultados registrados." : "No hay partidos programados."}</EmptyState>;
}

export function TeamsPage({ sesion }) {
  const sports = useSportsTeams();
  const demo = useDemo();
  sesion = sports.connection?.session ?? sesion;
  const { equipos: equiposDemo, torneos, participaciones, partidos, resultados, ahora } = sports.connection ? { equipos: sports.teams, torneos: [], participaciones: [], partidos: [], resultados: [], ahora: new Date() } : demo;
  const [vista, setVista] = useState("equipos");
  const [activo, setActivo] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [disciplina, setDisciplina] = useState("Todas");
  const disciplinas = ["Todas", ...new Set(equiposDemo.filter((equipo) => sports.connection || equipoPublico(equipo)).map(({ disciplina: itemDisciplina }) => itemDisciplina))];
  const equipos = useMemo(() => equiposDemo.filter((equipo) => {
    const coincideDisciplina = disciplina === "Todas" || equipo.disciplina === disciplina;
    const texto = `${equipo.nombre} ${equipo.disciplina}`.toLowerCase();
    return (sports.connection || equipoPublico(equipo)) && coincideDisciplina && texto.includes(busqueda.toLowerCase());
  }), [busqueda, disciplina, equiposDemo, sports.connection]);
  const limpiarFiltros = () => {
    setBusqueda("");
    setDisciplina("Todas");
  };

  return <section className="content-panel"><SectionHeader titulo="Deportes" descripcion={sports.connection ? "Consulta de equipos institucionales." : "Equipos, torneos, partidos y resultados con datos demostrativos."} />{sports.loading && <p role="status">Cargando equipos?</p>}{sports.error && <p role="alert">{sports.error}</p>}<nav className="role-navigation" aria-label="Secciones deportivas">{[{ id: "equipos", nombre: "Equipos" }, { id: "torneos", nombre: "Torneos" }, { id: "partidos", nombre: "Partidos" }, { id: "resultados", nombre: "Resultados" }, ...(sesion?.rol === "estudiante" ? [{ id: "favoritos", nombre: "Mis favoritos" }] : [])].map((opcion) => <button type="button" key={opcion.id} aria-pressed={vista === opcion.id} className={vista === opcion.id ? "filter-button active" : "filter-button"} onClick={() => setVista(opcion.id)}>{opcion.nombre}</button>)}</nav>{vista === "equipos" ? <><div className="team-filters"><input className="search-input" type="search" value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Buscar por equipo o disciplina" aria-label="Buscar equipos" /><ClearFiltersButton onClear={limpiarFiltros} /></div><CategoryFilters categorias={disciplinas} valor={disciplina} onChange={setDisciplina} /><Grid items={equipos} renderCard={(item) => <TeamCard equipo={item} onSelect={setActivo} />} />{equipos.length === 0 && <EmptyState>No hay equipos demostrativos que coincidan con tu bÃºsqueda.</EmptyState>}<DetailPanel item={activo} titulo={activo?.nombre} onClose={() => setActivo(null)}><p><strong>Disciplina:</strong> {activo?.disciplina}</p><p><strong>Horario:</strong> {activo?.horario}</p><p><strong>Espacio:</strong> {activo?.espacio}</p><p>{activo?.descripcion}</p><p><strong>Torneos inscritos:</strong> {torneosEquipo(torneos.filter((t) => torneoPublico(t, ahora)), participaciones, activo?.id).map((torneo) => torneo.nombre).join(", ") || "Ninguno"}</p>{activo && <><h3>Partidos del equipo</h3><MatchList partidos={partidosEquipo(partidos, activo.id).filter((p) => partidoPublico(p, equiposDemo, torneos))} equipos={equiposDemo} resultados={resultados} /></>}</DetailPanel></> : vista === "torneos" || vista === "partidos" || vista === "resultados" ? (sports.connection ? <RealCompetitionsPublic vista={vista} teams={equipos} /> : <PublicTournaments />) : vista === "favoritos" ? <FavoriteTeams sesion={sesion} /> : <SportsMatches key={vista} modo={vista} />}</section>;
}

export function EventsPage({ sesion, onNavigate }) {
  const { eventos: datosEventos, setEventos, estudiantes, ahora } = useDemo(); const eventosDemo = eventosVigentes(datosEventos, ahora).map((e) => ({ ...e, titulo: e.nombre }));
  const [categoria, setCategoria] = useState("Todas"); const [activo, setActivo] = useState(null); const [consultado, setConsultado] = useState(false);
  const categorias = ["Todas", ...new Set(eventosDemo.map(({ categoria: itemCategoria }) => itemCategoria))]; const eventos = eventosDemo.filter((item) => categoria === "Todas" || item.categoria === categoria);
  const actual = eventosDemo.find((e) => e.id === activo?.id); const estudiante = sesion?.rol === "estudiante" ? estudiantes.find((e) => e.id === sesion.estudianteId) : null; const inscripcion = actual?.asistentes.find((a) => a.estudianteId === estudiante?.id);
  return <section className="content-panel"><SectionHeader titulo="Eventos" descripcion="Agenda acadÃ©mica, cultural y deportiva con datos demostrativos." /><CategoryFilters categorias={categorias} valor={categoria} onChange={setCategoria} /><Grid items={eventos} renderCard={(item) => <EventCard evento={item} onSelect={(evento) => { setActivo(evento); setConsultado(false); }} />} /><DetailPanel item={actual} titulo={actual?.titulo} onClose={() => setActivo(null)}>{actual && <EventImage categoria={actual.categoria} />}<p className="card-meta">{actual?.fecha} Â· {actual?.hora} Â· {actual?.lugar}</p><p>{actual?.descripcion}</p><p>Requisitos: {actual?.requisitos || "Por confirmar"} Â· Horas becarias: {actual?.horasOfrecidas || 0}</p>{estudiante ? <button type="button" className="primary-button" disabled={actual?.estado !== "Publicado"} onClick={() => { setEventos((prev) => cambiarInscripcion(prev, actual.id, estudiante)); setConsultado(true); }}>{inscripcion && inscripcion.estado !== "Cancelada" ? "Cancelar inscripciÃ³n" : "Inscribirse"}</button> : <button type="button" className="primary-button" onClick={() => onNavigate("login")}>Iniciar sesiÃ³n</button>}{consultado && <p className="demo-feedback">InscripciÃ³n actualizada en memoria demostrativa.</p>}</DetailPanel></section>;
}
