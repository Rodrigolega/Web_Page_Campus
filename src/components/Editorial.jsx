import { useState } from "react";
import { useDemo } from "../data/DemoContext";
import { permiteEditorial } from "../data/authDemo";
import { categoriasNoticias } from "../data/editorialDemo";
import { imagenesEditoriales } from "../data/editorialImages";
import { fechaLocalCampus } from "../data/eventTime";

const nuevoFormulario = () => ({ titulo: "", resumen: "", contenido: "", categoria: "Académico", imagen: "", fechaNoticia: fechaLocalCampus(new Date().toISOString()).slice(0, 10), destacada: false });
export function Editorial({ sesion }) {
  const { noticias, accionEditorial } = useDemo();
  const admin = permiteEditorial(sesion?.rol, "gestionar");
  const autor = permiteEditorial(sesion?.rol, "proponer");
  const [form, setForm] = useState(nuevoFormulario); const [id, setId] = useState(""); const [mensaje, setMensaje] = useState(""); const [imagenFallida, setImagenFallida] = useState("");
  if (!admin && !autor) return <p>Sin acceso editorial.</p>;
  const lista = admin ? noticias : noticias.filter((n) => n.autorId === sesion.id);
  function ejecutar(accion, datos) { const error = accionEditorial(sesion, accion, datos); setMensaje(error || "Cambio editorial aplicado en memoria demostrativa."); return !error; }
  function guardar(e) {
    e.preventDefault();
    const datos = { ...form, id: id || `noticia-${Date.now()}-${Math.random().toString(36).slice(2, 8)}` };
    if (ejecutar(id ? "editar" : "crear", datos)) { setForm(nuevoFormulario()); setId(""); }
  }
  return <><h2>{admin ? "Gestor editorial" : "Proponer noticia"}</h2><p>Contenido demostrativo en memoria. {admin ? "La aprobación y la publicación son pasos separados." : "Tu propuesta quedará pendiente de revisión y no será pública."}</p>
    <form className="demo-form" onSubmit={guardar}><h3>{id ? "Editar noticia" : admin ? "Crear borrador" : "Enviar propuesta"}</h3>
      <label>Título <input required maxLength="150" value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} /></label>
      <label>Resumen <textarea required maxLength="400" value={form.resumen} onChange={(e) => setForm({ ...form, resumen: e.target.value })} /></label>
      <label>Contenido completo <textarea required rows="6" value={form.contenido} onChange={(e) => setForm({ ...form, contenido: e.target.value })} /></label>
      <label>Categoría <select value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })}>{categoriasNoticias.map((c) => <option key={c}>{c}</option>)}</select></label>
      <label>Fecha de la noticia <input type="date" required value={form.fechaNoticia} onChange={(e) => setForm({ ...form, fechaNoticia: e.target.value })} /></label>
      <label>Imagen de portada opcional <select value={form.imagen || ""} onChange={(e) => { setForm({ ...form, imagen: e.target.value }); setImagenFallida(""); }}><option value="">Sin imagen</option>{form.imagen && !imagenesEditoriales.some((grupo) => grupo.opciones.some((imagen) => imagen.ruta === form.imagen)) && <option value={form.imagen}>Imagen local anterior: {form.imagen}</option>}{imagenesEditoriales.filter((grupo) => grupo.opciones.length).map((grupo) => <optgroup key={grupo.grupo} label={grupo.grupo}>{grupo.opciones.map((imagen) => <option key={imagen.ruta} value={imagen.ruta}>{imagen.nombre}</option>)}</optgroup>)}</select></label>
      {form.imagen && <div className="editorial-preview"><strong>Vista previa</strong>{imagenFallida === form.imagen ? <p>No se pudo cargar esta imagen local.</p> : <img src={form.imagen} alt="Vista previa de la portada seleccionada" onError={() => setImagenFallida(form.imagen)} />}</div>}
      {admin && <label><input type="checkbox" checked={Boolean(form.destacada)} onChange={(e) => setForm({ ...form, destacada: e.target.checked })} /> Destacar en Inicio cuando esté publicada</label>}
      <button className="nav-register-button">{id ? "Guardar cambios" : admin ? "Crear borrador" : "Enviar propuesta"}</button>{id && <button type="button" className="secondary-button" onClick={() => { setId(""); setForm(nuevoFormulario()); }}>Cancelar edición</button>}
    </form>{mensaje && <p role="status" className="demo-feedback">{mensaje}</p>}
    <h3 className="mt-4">{admin ? "Noticias y propuestas" : "Mis propuestas"}</h3>{!lista.length && <p>No hay registros editoriales.</p>}
    {lista.map((n) => <article className="demo-message mb-3" key={n.id}><h4>{n.titulo}</h4><p>{n.resumen}</p><p>{n.categoria} · {n.estado} · {n.autor} ({n.rolAutor}) {n.destacada ? "· Destacada" : ""}</p><p>Creación: {new Date(n.fechaCreacion).toLocaleDateString("es-MX", { timeZone: "America/Chihuahua" })} {n.fechaPublicacion && `· Publicación: ${new Date(n.fechaPublicacion).toLocaleDateString("es-MX", { timeZone: "America/Chihuahua" })}`}</p>
      {admin && <div className="role-navigation"><button type="button" className="secondary-button" onClick={() => { setId(n.id); setForm({ titulo: n.titulo, resumen: n.resumen, contenido: n.contenido, categoria: n.categoria, imagen: n.imagen || "", fechaNoticia: n.fechaNoticia || fechaLocalCampus(n.fechaPublicacion || n.fechaCreacion).slice(0, 10), destacada: n.destacada }); setImagenFallida(""); setMensaje(""); }}>Editar</button>{n.estado === "pendiente" && <><button type="button" className="secondary-button" onClick={() => ejecutar("aprobar", { id: n.id })}>Aprobar propuesta</button><button type="button" className="secondary-button" onClick={() => ejecutar("rechazar", { id: n.id })}>Rechazar</button></>}{n.estado === "borrador" && n.aprobada && <button type="button" className="secondary-button" onClick={() => ejecutar("publicar", { id: n.id })}>Publicar</button>}{n.estado === "publicada" && <button type="button" className="secondary-button" onClick={() => ejecutar("despublicar", { id: n.id })}>Despublicar</button>}{n.estado !== "archivada" && <button type="button" className="secondary-button" onClick={() => ejecutar("archivar", { id: n.id })}>Archivar</button>}</div>}
    </article>)}
  </>;
}
