import { test } from "node:test";
import { strict as assert } from "node:assert";
import { fechaCampusAISO, fechaLocalCampus, estadoTemporal, eventosVigentes, partidoTemporal } from "./eventTime.js";
import { guardarEvento, cambiarInscripcion } from "./opportunitiesDemo.js";
import { asignarProfesor, gruposAcademicosDemo, gruposDeProfesor } from "./academicDemo.js";
import { sesionDeUsuario } from "./usersDemo.js";

test("fechas Chihuahua, publicación, orden y fin automático sin borrar historia", () => {
  const inicio = fechaCampusAISO("2027-01-18T10:00");
  assert.equal(inicio, "2027-01-18T16:00:00.000Z");
  assert.equal(fechaLocalCampus(inicio), "2027-01-18T10:00");
  const base = { nombre: "Evento", lugar: "Campus", inicioLocal: "2027-01-18T10:00", finLocal: "2027-01-18T12:00", estado: "Publicado", horasOfrecidas: 0 };
  let eventos = guardarEvento([], base, "e1");
  assert.throws(() => guardarEvento(eventos, base, "e2"), /Ya existe/);
  eventos = cambiarInscripcion(eventos, "e1", { id: "a1", nombre: "Andrea" }, Date.parse("2027-01-18T15:00:00Z"));
  assert.equal(estadoTemporal(eventos[0], Date.parse("2027-01-18T17:00:00Z")), "en curso");
  assert.equal(eventosVigentes(eventos, Date.parse("2027-01-18T18:00:00Z")).length, 0);
  assert.equal(eventos[0].asistentes.length, 1);
  assert.equal(eventosVigentes([{ ...eventos[0], estado: "Borrador" }], Date.parse("2027-01-18T15:00:00Z")).length, 0);
  assert.equal(eventosVigentes([{ ...eventos[0], estado: "Cancelado" }], Date.parse("2027-01-18T15:00:00Z")).length, 0);
  const posterior = { ...eventos[0], id: "e3", inicioAt: "2027-01-18T17:00:00Z", finAt: "2027-01-18T20:00:00Z" };
  assert.deepEqual(eventosVigentes([posterior, eventos[0]], Date.parse("2027-01-18T15:00:00Z")).map((e) => e.id), ["e1", "e3"]);
  assert.equal(partidoTemporal({ estado: "programado", fechaHora: inicio, finAt: "2027-01-18T18:00:00Z" }, Date.parse("2027-01-18T18:01:00Z")), "pendiente de resultado");
});

test("rol asignado en usuario y transferencia de grupo", () => {
  const usuarios = [{ id: "p1", rol: "profesor", estado: "Activo" }, { id: "p2", rol: "profesor", estado: "Activo" }];
  const grupos = asignarProfesor(gruposAcademicosDemo, "g1", "p2", usuarios);
  assert.equal(grupos.find((g) => g.id === "g1").profesorId, "p2");
  assert.equal(gruposDeProfesor(grupos, { rol: "profesor", profesorId: "p1" }).length, 0);
  assert.deepEqual(gruposDeProfesor(grupos, { rol: "profesor", profesorId: "p2" }).map((g) => g.id), ["g1"]);
  assert.equal(gruposDeProfesor(grupos, { rol: "estudiante", profesorId: "p2" }).length, 0);
  assert.equal(sesionDeUsuario({ ...usuarios[0], rol: "coordinador" }).rol, "coordinador");
  assert.equal(sesionDeUsuario({ ...usuarios[0], estado: "Inactivo" }), null);
});
