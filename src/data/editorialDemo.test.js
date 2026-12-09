import { test } from "node:test";
import { strict as assert } from "node:assert";
import { noticiasPublicas, noticiasDestacadas, operarEditorial } from "./editorialDemo.js";
import { imagenesEditoriales } from "./editorialImages.js";
import { existsSync } from "node:fs";

const ahora = "2027-01-01T12:00:00Z";
const admin = { id: "admin-demo", nombre: "Administración", rol: "admin" };
const profesor = { id: "profesor-demo", nombre: "Patricia", rol: "profesor" };
const base = { id: "n1", titulo: "Jornada académica", resumen: "Resumen", contenido: "Contenido completo", categoria: "Académico", imagen: "", destacada: true };

test("borradores, edición, publicación, despublicación y archivado comparten visibilidad", () => {
  let noticias = operarEditorial([], admin, "crear", base, ahora);
  assert.equal(noticias[0].estado, "borrador");
  assert.equal(noticiasPublicas(noticias).length, 0);
  noticias = operarEditorial(noticias, admin, "publicar", { id: "n1" }, ahora);
  assert.equal(noticiasPublicas(noticias)[0].titulo, base.titulo);
  assert.equal(noticiasDestacadas(noticias)[0].id, "n1");
  assert.equal(noticias[0].fechaPublicacion, ahora);
  noticias = operarEditorial(noticias, admin, "editar", { ...base, titulo: "Título actualizado", destacada: false }, ahora);
  assert.equal(noticiasPublicas(noticias)[0].titulo, "Título actualizado");
  assert.equal(noticiasDestacadas(noticias).length, 0);
  noticias = operarEditorial(noticias, admin, "despublicar", { id: "n1" }, ahora);
  assert.equal(noticiasPublicas(noticias).length, 0);
  noticias = operarEditorial(noticias, admin, "publicar", { id: "n1" }, ahora);
  noticias = operarEditorial(noticias, admin, "archivar", { id: "n1" }, ahora);
  assert.equal(noticias[0].estado, "archivada");
  assert.equal(noticiasPublicas(noticias).length, 0);
  assert.throws(() => operarEditorial(noticias, admin, "publicar", { id: "n1" }, ahora), /estado actual/);
});

test("imagen opcional, fecha editorial, edición y publicación comparten el mismo registro", () => {
  const ruta = "/images/news/biblioteca.jpg";
  let noticias = operarEditorial([], admin, "crear", { ...base, imagen: ruta, fechaNoticia: "2027-05-18" }, ahora);
  assert.equal(noticias[0].imagen, ruta);
  assert.equal(noticias[0].fechaNoticia, "2027-05-18");
  noticias = operarEditorial(noticias, admin, "publicar", { id: "n1" }, ahora);
  assert.equal(noticiasPublicas(noticias)[0].imagen, ruta);
  noticias = operarEditorial(noticias, admin, "editar", { ...base, imagen: "/images/events/cultural.jpg", fechaNoticia: "2027-05-18" }, ahora);
  assert.equal(noticiasPublicas(noticias)[0].imagen, "/images/events/cultural.jpg");
  noticias = operarEditorial(noticias, admin, "editar", { ...base, imagen: "", fechaNoticia: "2027-05-19" }, ahora);
  assert.equal(noticias.length, 1);
  assert.equal(noticiasPublicas(noticias)[0].imagen, "");
  let sinImagen = operarEditorial([], admin, "crear", { ...base, imagen: "" }, ahora);
  sinImagen = operarEditorial(sinImagen, admin, "publicar", { id: "n1" }, ahora);
  assert.equal(noticiasDestacadas(sinImagen)[0].imagen, "");
  assert.equal(noticiasPublicas(noticias)[0].fechaNoticia, "2027-05-19");
  noticias = operarEditorial(noticias, admin, "despublicar", { id: "n1" }, ahora);
  assert.equal(noticiasPublicas(noticias).length, 0);
  noticias = operarEditorial(noticias, admin, "publicar", { id: "n1" }, ahora);
  assert.equal(noticiasPublicas(noticias)[0].imagen, "");
  assert.throws(() => operarEditorial([], admin, "crear", { ...base, fechaNoticia: "2027-02-30" }, ahora), /fecha válida/);
  assert.throws(() => operarEditorial([], admin, "crear", { ...base, imagen: "/images/shop/termo.jpg" }, ahora), /ruta local/);
});

test("el catálogo editorial referencia archivos locales existentes", () => {
  const grupos = imagenesEditoriales.map((grupo) => grupo.grupo);
  assert.deepEqual(grupos, ["Campus", "Eventos", "Noticias", "Deportes"]);
  const imagenes = imagenesEditoriales.flatMap((grupo) => grupo.opciones);
  assert.ok(imagenes.length > 0);
  for (const imagen of imagenes) assert.ok(existsSync(new URL(`../../public${imagen.ruta}`, import.meta.url)), imagen.ruta);
});

test("propuestas por rol necesitan aprobación y publicación administrativas", () => {
  let noticias = operarEditorial([], profesor, "crear", base, ahora);
  assert.equal(noticias[0].estado, "pendiente");
  assert.equal(noticias[0].autorId, profesor.id);
  assert.equal(noticias[0].rolAutor, "profesor");
  assert.equal(noticiasPublicas(noticias).length, 0);
  assert.throws(() => operarEditorial(noticias, profesor, "publicar", { id: "n1" }, ahora), /administración/);
  assert.throws(() => operarEditorial(noticias, admin, "publicar", { id: "n1" }, ahora), /estado actual/);
  noticias = operarEditorial(noticias, admin, "aprobar", { id: "n1" }, ahora);
  assert.equal(noticiasPublicas(noticias).length, 0);
  noticias = operarEditorial(noticias, admin, "publicar", { id: "n1" }, ahora);
  assert.equal(noticiasPublicas(noticias).length, 1);
  assert.equal(noticias[0].autorId, profesor.id);
  for (const rol of ["coordinador", "entrenador"]) {
    const sesion = { id: rol, nombre: rol, rol };
    let propuestas = operarEditorial([], sesion, "crear", base, ahora);
    propuestas = operarEditorial(propuestas, admin, "rechazar", { id: "n1" }, ahora);
    assert.equal(propuestas[0].estado, "rechazada");
    assert.equal(noticiasPublicas(propuestas).length, 0);
  }
  for (const rol of ["estudiante", "becario"]) assert.throws(() => operarEditorial([], { id: rol, nombre: rol, rol }, "crear", base, ahora), /permiso/);
  assert.throws(() => operarEditorial([], admin, "crear", { ...base, imagen: "https://ejemplo.com/a.jpg" }, ahora), /ruta local/);
  assert.throws(() => operarEditorial([], admin, "crear", { ...base, titulo: "  " }, ahora), /Completa/);
});
