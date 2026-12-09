import { useState } from "react";
import { useDemo } from "../data/DemoContext";
import { EventImage } from "./EventImage";
import { noticiasPublicas } from "../data/editorialDemo";
import { cambiarInscripcion, oportunidadesPara } from "../data/opportunitiesDemo";

export function Opportunities({ sesion, onNavigate }) {
  const { eventos, setEventos, estudiantes, favoritos, ahora, noticias: noticiasCompartidas } = useDemo();
  const [categoria, setCategoria] = useState("Todas");
  const estudiante = sesion?.rol === "estudiante" ? estudiantes.find((e) => e.id === sesion.estudianteId) : null;
  const inscrito = (evento) => evento.participacion && evento.participacion.estado !== "Cancelada";
  const ofertas = oportunidadesPara(eventos, estudiante?.id, ahora);
  const noticias = noticiasPublicas(noticiasCompartidas).map((n) => ({ id: `aviso-${n.id}`, nombre: n.titulo, categoria: "Avisos", descripcion: n.resumen, fecha: n.fechaPublicacion ? new Date(n.fechaPublicacion).toLocaleDateString("es-MX", { timeZone: "America/Chihuahua" }) : "", lugar: "Portal universitario", estado: "Publicado", requisitos: "Consulta informativa", esAviso: true }));
  const interesesDeportivos = favoritos.some((f) => f.estudianteId === estudiante?.id);
  const ordenadas = [...ofertas, ...noticias].sort((a, b) => (Number(Boolean(inscrito(b))) + Number(interesesDeportivos && b.categoria === "Deportes")) - (Number(Boolean(inscrito(a))) + Number(interesesDeportivos && a.categoria === "Deportes")));
  const categorias = ["Todas", "Con horas", ...new Set(ordenadas.map((e) => e.categoria))];
  const visibles = ordenadas.filter((e) => categoria === "Todas" || (categoria === "Con horas" ? Number(e.horasOfrecidas) > 0 : e.categoria === categoria));
  return <section className="dashboard-section"><div className="section-heading"><div><p className="eyebrow">CONTENIDO DEMOSTRATIVO</p><h2>Oportunidades para ti</h2></div></div><p>{estudiante ? `Para ${estudiante.nombre}: tus inscripciones y afinidad deportiva aparecen primero.` : "Explora actividades y avisos para la comunidad."}</p><div className="filter-row">{categorias.map((c) => <button key={c} type="button" aria-pressed={categoria === c} className={categoria === c ? "filter-button active" : "filter-button"} onClick={() => setCategoria(c)}>{c}</button>)}</div>{visibles.length ? <div className="row g-3">{visibles.map((e) => <div className="col-12 col-md-6 col-xl-4" key={e.id}><article className="public-card h-100">{!e.esAviso && <EventImage categoria={e.categoria} />}<p className="category-pill">{e.categoria} · {e.estado}</p><h3>{e.nombre}</h3><p>{e.descripcion || "Actividad universitaria demostrativa."}</p><p>{e.fecha} · {e.lugar}</p><p>Requisitos: {e.requisitos || "Por confirmar"}</p>{Number(e.horasOfrecidas) > 0 && <p>{e.horasOfrecidas} horas becarias · {e.condicionesHoras || "Condiciones por confirmar"}</p>}{e.esAviso ? <button type="button" className="text-button" onClick={() => onNavigate("noticias")}>Consultar aviso</button> : estudiante ? <><p>Inscripción: {e.participacion?.estado || "Sin inscripción"}</p><button type="button" className="secondary-button" onClick={() => setEventos((prev) => cambiarInscripcion(prev, e.id, estudiante, ahora))}>{inscrito(e) ? "Cancelar inscripción" : "Inscribirme"}</button></> : <button type="button" className="text-button" onClick={() => onNavigate("login")}>Iniciar sesión para inscribirse</button>}</article></div>)}</div> : <p>No hay oportunidades en esta categoría.</p>}</section>;
}
