import { test } from "node:test";
import { strict as assert } from "node:assert";
import { guardarEvento, cambiarInscripcion, registrarHoras, validarHoras, rechazarHoras, actividadesBecarias, oportunidadesPara } from "./opportunitiesDemo.js";
import { rolesDemo, permisosPorRol, permiteDeporte } from "./authDemo.js";
import { agregarFavorito, partidosFavoritos } from "./sportsDemo.js";

test("inscripción y validación de horas requieren asistencia", () => {
  const estudiante = { id: "a1", nombre: "Andrea" };
  let eventos = [{ id: "e1", nombre: "Voluntariado", estado: "Publicado", categoria: "Voluntariado", inicioAt: "2099-01-01T15:00:00Z", finAt: "2099-01-01T18:00:00Z", horasOfrecidas: 4, asistentes: [] }];
  eventos = cambiarInscripcion(eventos, "e1", estudiante);
  assert.equal(oportunidadesPara(eventos, "a1")[0].participacion.estado, "Pendiente");
  const datos = { id: "h1", estudianteId: "a1", eventoId: "e1", semestre: "Semestre 1", cantidad: 4, responsableId: "becario-demo" };
  assert.throws(() => registrarHoras([], eventos, datos), /Confirma la asistencia/);
  eventos = eventos.map((e) => ({ ...e, asistentes: e.asistentes.map((a) => ({ ...a, asistio: true })) }));
  let horas = registrarHoras([], eventos, datos);
  assert.equal(horas[0].estado, "pendiente");
  assert.throws(() => registrarHoras(horas, eventos, datos), /Ya hay horas/);
  assert.equal(rechazarHoras(horas, "h1")[0].estado, "rechazada");
  assert.equal(horas[0].estado, "pendiente");
  horas = validarHoras(horas, eventos, "h1");
  assert.equal(horas[0].estado, "validada");
  assert.equal(horas.filter((h) => h.estudianteId === "a2").length, 0);
  assert.throws(() => registrarHoras([], eventos, { ...datos, estudianteId: "a2" }), /participación activa/);
});

test("evento publicado nuevo permite inscripción y horas validadas compartidas", () => {
  const form = { nombre: "Jornada demo", lugar: "Campus", inicioLocal: "2099-02-01T09:00", finLocal: "2099-02-01T12:00", estado: "Borrador", horasOfrecidas: 3, condicionesHoras: "Participar", requisitos: "Estudiante" };
  let eventos = guardarEvento([], form, "nuevo");
  assert.equal(oportunidadesPara(eventos, "a1").length, 0);
  eventos = guardarEvento(eventos, { ...form, estado: "Publicado" }, "nuevo");
  eventos = cambiarInscripcion(eventos, "nuevo", { id: "a1", nombre: "Andrea" });
  assert.equal(oportunidadesPara(eventos, "a1")[0].participacion.estudianteId, "a1");
  const registro = { id: "h", estudianteId: "a1", eventoId: "nuevo", semestre: "1", cantidad: 3, responsableId: "becario-demo" };
  assert.equal(actividadesBecarias([...eventos, { id: "sin-horas", estado: "Publicado", horasOfrecidas: 0 }]).length, 1);
  assert.throws(() => registrarHoras([], eventos, { ...registro, cantidad: 4 }), /cantidad válida/);
  assert.throws(() => registrarHoras([], eventos, registro), /Confirma la asistencia/);
  eventos = eventos.map((e) => ({ ...e, asistentes: e.asistentes.map((a) => ({ ...a, asistio: true })) }));
  let horas = registrarHoras([], eventos, registro);
  assert.equal(horas[0].estado, "pendiente");
  horas = validarHoras(horas, eventos, "h");
  assert.equal(horas.filter((h) => h.estudianteId === "a1" && h.estado === "validada").reduce((s, h) => s + h.horas, 0), 3);
  assert.equal(horas.filter((h) => h.estudianteId === "a2").length, 0);
});

test("perfiles y favoritos demostrativos mantienen sus permisos y selecciones", () => {
  assert.equal(rolesDemo.length, 6);
  for (const rol of rolesDemo) assert.ok(permisosPorRol[rol.id]?.includes("perfil"));
  assert.equal(permiteDeporte("entrenador", "gestionar_resultados"), false);
  assert.equal(permiteDeporte("coordinador", "gestionar_resultados"), true);
  const favoritos = agregarFavorito([], "a1", "halcones");
  const partidos = [{ id: "p1", localId: "halcones", visitanteId: "aguilas" }];
  assert.equal(partidosFavoritos(partidos, favoritos, "a1").length, 1);
  assert.equal(partidosFavoritos(partidos, favoritos, "a2").length, 0);
});
