import { test } from "node:test";
import { strict as assert } from "node:assert";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { operarDeporte, participantesTorneo, partidoPublico, partidosEquipo, torneoPublico } from "./sportsAdmin.js";

test("torneo público y partido del equipo usan la relación compartida", async () => {
  const coordinador = { rol: "coordinador" };
  let estado = { equipos: [{ id: "a", nombre: "Halcones", disciplina: "Baloncesto", estado: "activo", publicado: true }, { id: "b", nombre: "Águilas", disciplina: "Baloncesto", estado: "activo", publicado: true }], disciplinas: ["Baloncesto"], torneos: [], participaciones: [], partidos: [], resultados: [], reportes: [] };
  const torneo = { id: "t", nombre: "Copa demo", descripcion: "Torneo universitario", disciplina: "Baloncesto", temporada: "2027", inicio: "2027-01-01", fin: "2027-12-31", lugar: "Gimnasio", estado: "inscripciones abiertas", publicado: true, equipoIds: ["a", "b"] };
  estado = operarDeporte(estado, coordinador, "torneo", torneo);
  estado = operarDeporte(estado, coordinador, "partido", { id: "p", torneoId: "t", localId: "a", visitanteId: "b", fechaHora: "2027-03-01T18:00:00Z", finAt: "2027-03-01T20:00:00Z", lugar: "Gimnasio", estado: "programado", publicado: true });
  assert.equal(torneoPublico(estado.torneos[0], Date.parse("2027-03-01T12:00:00Z")), true);
  const lista = partidosEquipo(estado.partidos, "a").filter((p) => partidoPublico(p, estado.equipos, estado.torneos));
  const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });
  try {
    const { TournamentCard } = await server.ssrLoadModule("/src/components/SportsAdmin.jsx");
    const { MatchList } = await server.ssrLoadModule("/src/components/Sports.jsx");
    const torneoHTML = renderToStaticMarkup(React.createElement(TournamentCard, { torneo: estado.torneos[0], participantes: participantesTorneo(estado.equipos, estado.participaciones, "t"), onSelect() {} }));
    const partidoHTML = renderToStaticMarkup(React.createElement(MatchList, { partidos: lista, equipos: estado.equipos, resultados: estado.resultados }));
    assert.match(torneoHTML, /Copa demo/);
    assert.match(torneoHTML, /Halcones, Águilas/);
    assert.match(partidoHTML, /Halcones vs\. Águilas/);
    assert.match(partidoHTML, /Gimnasio/);
    assert.equal(partidosEquipo(estado.partidos, "b").length, 1);
  } finally { await server.close(); }
});
