// Datos y operaciones demostrativas; no describen contratos del backend.
export const partidosIniciales = [
  { id: "partido-1", localId: "halcones", visitanteId: "aguilas", fechaHora: "2027-02-12T17:00:00-06:00", lugar: "Gimnasio universitario", disciplina: "Baloncesto", estado: "programado" },
  { id: "partido-2", localId: "aguilas", visitanteId: "halcones", fechaHora: "2026-11-25T17:00:00-06:00", lugar: "Gimnasio universitario", disciplina: "Baloncesto", estado: "finalizado" },
  { id: "partido-3", localId: "auroras", visitanteId: "cometas", fechaHora: "2027-02-20T16:00:00-06:00", lugar: "Canchas centrales", disciplina: "Voleibol", estado: "programado" },
  { id: "partido-4", localId: "cometas", visitanteId: "auroras", fechaHora: "2026-11-28T16:00:00-06:00", lugar: "Canchas centrales", disciplina: "Voleibol", estado: "finalizado" },
];
export const resultadosIniciales = [
  { partidoId: "partido-2", local: 54, visitante: 58, fechaRegistro: "2026-11-25T23:00:00Z", estado: "publicado" },
  { partidoId: "partido-4", local: 1, visitante: 3, fechaRegistro: "2026-11-28T23:00:00Z", estado: "publicado" },
];
export function filtrarPartidos(partidos, { equipoId = "", disciplina = "", estado = "" } = {}) {
  return partidos.filter((p) => (!equipoId || p.localId === equipoId || p.visitanteId === equipoId) && (!disciplina || p.disciplina === disciplina) && (!estado || p.estado === estado));
}
export function agregarFavorito(favoritos, estudianteId, equipoId) {
  return favoritos.some((f) => f.estudianteId === estudianteId && f.equipoId === equipoId) ? favoritos : [...favoritos, { id: `favorito:${estudianteId}:${equipoId}`, estudianteId, equipoId }];
}
export function quitarFavorito(favoritos, estudianteId, equipoId) { return favoritos.filter((f) => f.estudianteId !== estudianteId || f.equipoId !== equipoId); }
export function partidosFavoritos(partidos, favoritos, estudianteId) {
  const ids = new Set(favoritos.filter((f) => f.estudianteId === estudianteId).map((f) => f.equipoId));
  return partidos.filter((p) => ids.has(p.localId) || ids.has(p.visitanteId));
}
export function resultadoFinal(partido, resultados) { return partido.estado === "finalizado" ? resultados.find((r) => r.partidoId === partido.id && r.estado === "publicado") : undefined; }
export function guardarResultado(resultados, partidos, partidoId, local, visitante, fechaRegistro) {
  const partido = partidos.find((p) => p.id === partidoId);
  if (!partido || partido.estado !== "finalizado" || !Number.isInteger(local) || local < 0 || !Number.isInteger(visitante) || visitante < 0 || !fechaRegistro) return resultados;
  return [...resultados.filter((r) => r.partidoId !== partidoId), { partidoId, local, visitante, fechaRegistro, estado: "publicado" }];
}
