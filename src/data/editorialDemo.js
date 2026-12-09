import { permiteEditorial } from "./authDemo.js";
import { fechaLocalCampus } from "./eventTime.js";

export const categoriasNoticias = ["Académico", "Comunidad", "Cultura", "Deportes", "Bienestar", "Avisos"];
export const noticiasPublicas = (noticias) => noticias.filter((n) => n.estado === "publicada");
export const noticiasDestacadas = (noticias) => noticiasPublicas(noticias).filter((n) => n.destacada);

export function operarEditorial(noticias, sesion, accion, datos, fecha) {
  const admin = permiteEditorial(sesion?.rol, "gestionar");
  const proponer = permiteEditorial(sesion?.rol, "proponer");
  if ((!admin && !proponer) || !sesion?.id || !sesion?.nombre) throw new Error("El rol no tiene permiso editorial o falta la identidad.");
  if (!Number.isFinite(Date.parse(fecha))) throw new Error("Fecha editorial inválida.");
  const noticia = noticias.find((n) => n.id === datos.id);
  if (accion === "crear") {
    if (!datos.id || noticia) throw new Error("Identificador de noticia inválido o duplicado.");
    const campos = validarContenido(datos, fechaLocalCampus(fecha).slice(0, 10));
    return [...noticias, { id: datos.id, ...campos, autorId: sesion.id, autor: sesion.nombre, rolAutor: sesion.rol, fechaCreacion: fecha, fechaPublicacion: null, estado: admin ? "borrador" : "pendiente", aprobada: admin, destacada: admin && Boolean(datos.destacada) }];
  }
  if (!admin) throw new Error("Solo administración puede revisar o editar noticias.");
  if (!noticia) throw new Error("No se encontró la noticia.");
  let cambios;
  if (accion === "editar") cambios = { ...validarContenido(datos, noticia.fechaNoticia || fechaLocalCampus(noticia.fechaPublicacion || noticia.fechaCreacion).slice(0, 10)), destacada: Boolean(datos.destacada) };
  else if (accion === "aprobar" && noticia.estado === "pendiente") cambios = { estado: "borrador", aprobada: true };
  else if (accion === "rechazar" && noticia.estado === "pendiente") cambios = { estado: "rechazada", aprobada: false };
  else if (accion === "publicar" && noticia.estado === "borrador" && noticia.aprobada) cambios = { estado: "publicada", fechaPublicacion: fecha };
  else if (accion === "despublicar" && noticia.estado === "publicada") cambios = { estado: "borrador" };
  else if (accion === "archivar" && noticia.estado !== "archivada") cambios = { estado: "archivada" };
  else throw new Error("La acción no corresponde al estado actual de la noticia.");
  return noticias.map((n) => n.id === noticia.id ? { ...n, ...cambios } : n);
}

function validarContenido(datos, fechaPorDefecto) {
  const texto = (valor) => typeof valor === "string" ? valor.trim() : "";
  const titulo = texto(datos.titulo), resumen = texto(datos.resumen), contenido = texto(datos.contenido), imagen = texto(datos.imagen);
  if (!titulo || !resumen || !contenido || !categoriasNoticias.includes(datos.categoria)) throw new Error("Completa título, resumen, contenido y categoría.");
  if (imagen && (!/^\/images\/(news|campus|events|sports)\/[^/?#]+$/i.test(imagen) || imagen.includes("..") || imagen.includes("\\"))) throw new Error("La imagen debe ser una ruta local de la biblioteca de imágenes.");
  const fechaNoticia = datos.fechaNoticia === undefined ? fechaPorDefecto : texto(datos.fechaNoticia);
  const fechaISO = /^\d{4}-\d{2}-\d{2}$/.test(fechaNoticia) ? new Date(`${fechaNoticia}T12:00:00Z`) : new Date(NaN);
  if (!Number.isFinite(fechaISO.getTime()) || fechaISO.toISOString().slice(0, 10) !== fechaNoticia) throw new Error("Selecciona una fecha válida para la noticia.");
  return { titulo, resumen, contenido, categoria: datos.categoria, imagen, fechaNoticia };
}
