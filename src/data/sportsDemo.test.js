import { test } from "node:test";
import { strict as assert } from "node:assert";
import { partidosIniciales, resultadosIniciales, filtrarPartidos, agregarFavorito, quitarFavorito, partidosFavoritos, resultadoFinal, guardarResultado } from "./sportsDemo.js";
import { equiposDemo } from "./publicContent.js";
import { estudiantesDemo } from "./academicDemo.js";
import { permiteDeporte } from "./authDemo.js";

test("favoritos únicos e independientes por estudiante", () => {
  let favoritos = agregarFavorito([], "a1", "halcones");
  favoritos = agregarFavorito(favoritos, "a1", "auroras");
  favoritos = agregarFavorito(favoritos, "a1", "halcones");
  favoritos = agregarFavorito(favoritos, "a2", "auroras");
  assert.equal(favoritos.length, 3);
  assert.equal(favoritos.filter((f) => f.estudianteId === "a1").length, 2);
  assert.equal(partidosFavoritos(partidosIniciales, favoritos, "a2").length, 2);
  assert.equal(quitarFavorito(favoritos, "a1", "auroras").filter((f) => f.estudianteId === "a2").length, 1);
});

test("equipos y estudiantes tienen referencias válidas y el partido aparece para ambos equipos", () => {
  const ids = new Set(equiposDemo.map((e) => e.id));
  assert.ok(estudiantesDemo.some((e) => e.id === "a1"));
  for (const p of partidosIniciales) {
    assert.ok(ids.has(p.localId) && ids.has(p.visitanteId));
    assert.ok(filtrarPartidos(partidosIniciales, { equipoId: p.localId }).includes(p));
    assert.ok(filtrarPartidos(partidosIniciales, { equipoId: p.visitanteId }).includes(p));
    assert.equal(equiposDemo.find((e) => e.id === p.localId).disciplina, p.disciplina);
    assert.equal(equiposDemo.find((e) => e.id === p.visitanteId).disciplina, p.disciplina);
  }
  assert.ok(filtrarPartidos(partidosIniciales, { disciplina: "Voleibol" }).every((p) => p.disciplina === "Voleibol"));
  assert.equal(filtrarPartidos(partidosIniciales, { disciplina: "Sin coincidencias" }).length, 0);
});

test("sólo los finalizados ofrecen resultado y sus actualizaciones se comparten", () => {
  const finalizado = partidosIniciales.find((p) => p.estado === "finalizado");
  const programado = partidosIniciales.find((p) => p.estado === "programado");
  assert.ok(resultadoFinal(finalizado, resultadosIniciales));
  assert.equal(resultadoFinal(programado, [...resultadosIniciales, { partidoId: programado.id, local: 99, visitante: 0 }]), undefined);
  const cambios = guardarResultado(resultadosIniciales, partidosIniciales, finalizado.id, 2, 3, "2026-12-08T00:00:00Z");
  assert.equal(resultadoFinal(finalizado, cambios).visitante, 3);
  assert.equal(guardarResultado(cambios, partidosIniciales, programado.id, 1, 0, "fecha"), cambios);
  assert.ok(permiteDeporte("coordinador", "gestionar_resultados"));
  assert.equal(permiteDeporte("admin", "gestionar_resultados"), false);
  assert.equal(permiteDeporte("estudiante", "gestionar_resultados"), false);
});
