import { IntegrationError } from './errors.js';
const TEAM = 'id nombre deporte categoria entrenador entrenadorId fotoUrl cupo inscritos lugaresDisponibles estoyInscrito';
export function adaptTeam(item) {
  return { ...item, disciplina: item.deporte, logo: item.fotoUrl, entrenadorIds: item.entrenadorId ? [item.entrenadorId] : [], jugadores: [] };
}
export function createSportsRepository(execute, session) {
  async function run(document, variables = {}) {
    const current = session.getSession();
    if (!current) throw new IntegrationError('UNAUTHENTICATED', 'Inicia sesión para consultar Deportes.');
    const data = await execute(document, variables, { token: current.token });
    if (session.getSession()?.token !== current.token) throw new IntegrationError('SESSION_INVALIDATED', 'La sesión cambió durante la operación.');
    return data;
  }
  return {
    async events() { return (await run(`query EventosCampus { eventos { id titulo categoria sede fecha horaInicio horaFin capacidad lugaresDisponibles estado creadoEn } }`)).eventos; },
    async event(id) { return (await run(`query EventoCampus($id: ID!) { evento(id: $id) { id titulo categoria sede fecha horaInicio horaFin capacidad lugaresDisponibles estado creadoEn } }`, { id })).evento; },
    async myEventRegistrations() { return (await run(`query MisEventosCampus { misRegistrosDeEventos { id eventoId nombreAsistente emailAsistente qrToken estado registradoEn } }`)).misRegistrosDeEventos; },
    async registerEvent(input) { return (await run(`mutation RegistrarEventoCampus($input: RegistrarAsistenteInput!) { registrarAsistente(input: $input) { id eventoId nombreAsistente emailAsistente qrToken estado registradoEn } }`, { input })).registrarAsistente; },
    async cancelEventRegistration(registroId) { return (await run(`mutation CancelarRegistroEventoCampus($registroId: ID!) { cancelarMiRegistroEvento(registroId: $registroId) { id eventoId estado } }`, { registroId })).cancelarMiRegistroEvento; },
    async eventQr(input) { return (await run(`mutation CredencialQRCampus($input: CrearQRInput!) { crearQR(input: $input) { ticketId qr { token refreshAt } ticket { estado usadoEn usadoEnPuerta } resumenEvento { titulo categoria sede iniciaEn } resumenPortador { nombre matricula facultad } reglasAcceso { puertaEntrada validoDesde validoHasta } } }`, { input })).crearQR; },
    async teams(assigned = false) {
      const field = assigned ? 'misEquiposDeportivos' : 'allEquipos';
      return (await run(`query EquiposCampus { ${field} { ${TEAM} } }`))[field].map(adaptTeam);
    },
    async createTeam(input) { return (await run(`mutation RegistrarEquipoCampus($nombre: String!, $deporte: String!, $categoria: String!, $entrenador: String, $fotoUrl: String) { registrarEquipo(nombre: $nombre, deporte: $deporte, categoria: $categoria, entrenador: $entrenador, fotoUrl: $fotoUrl) { ${TEAM} } }`, input)).registrarEquipo; },
    async updateTeam(input) { return (await run(`mutation ActualizarEquipoCampus($id: ID!, $nombre: String!, $deporte: String!, $categoria: String!, $entrenador: String, $fotoUrl: String) { actualizarEquipo(id: $id, nombre: $nombre, deporte: $deporte, categoria: $categoria, entrenador: $entrenador, fotoUrl: $fotoUrl) { ${TEAM} } }`, input)).actualizarEquipo; },
      async assignCoach(equipoId, entrenadorId) { return (await run(`mutation AsignarEntrenadorCampus($equipoId: ID!, $entrenadorId: ID!) { asignarEntrenador(equipoId: $equipoId, entrenadorId: $entrenadorId) { ${TEAM} } }`, { equipoId, entrenadorId })).asignarEntrenador; },
    async favorites() { return (await run('query FavoritosCampus { misFavoritosDeportivos { id equipoId } }')).misFavoritosDeportivos; },
    async favorite(equipoId, activo) { return (await run('mutation FavoritoCampus($equipoId: ID!, $activo: Boolean!) { cambiarFavoritoDeportivo(equipoId: $equipoId, activo: $activo) { id equipoId } }', { equipoId, activo })).cambiarFavoritoDeportivo; },
    async roster(equipoId) {
      return run(`query PlantillaCampus($equipoId: ID!) { inscritosDeEquipo(equipoId: $equipoId) { id usuarioId nombre apellido matricula carrera semestre posicion } asistenciasDeEquipo(equipoId: $equipoId) { id practicaId inscripcionId fecha estado } verEquipo(id: $equipoId) { id practicas { id fecha horaInicio horaFin ubicacionId } } }`, { equipoId });
    },
    async position(input) { return run('mutation FichaCampus($equipoId: ID!, $inscripcionId: ID!, $posicion: String!) { actualizarFichaJugador(equipoId: $equipoId, inscripcionId: $inscripcionId, posicion: $posicion) { id posicion } }', input); },
    async spaces() { return (await run('query SedesPractica { espacios(activo: true) { id nombre } }')).espacios; },
    async attendance(input) { return run('mutation AsistenciaCampus($input: AsistenciaPracticaInput!) { registrarAsistenciaPractica(input: $input) { id practicaId inscripcionId fecha estado } }', { input }); },
    async practice(input) { return run('mutation PracticaCampus($equipoId: ID!, $fecha: String!, $horaInicio: String!, $horaFin: String!, $ubicacionId: ID!) { registrarPractica(equipoId: $equipoId, fecha: $fecha, horaInicio: $horaInicio, horaFin: $horaFin, ubicacionId: $ubicacionId) { id fecha horaInicio horaFin ubicacionId } }', input); },
    async enroll(equipoId, input) { return run('mutation InscripcionCampus($equipoId: ID!, $input: InscripcionEquipoInput!) { inscribirseEnEquipo(equipoId: $equipoId, input: $input) { id } }', { equipoId, input }); },
    async withdraw(equipoId) { return run('mutation BajaCampus($equipoId: ID!) { darseDeBajaDeEquipo(equipoId: $equipoId) { id } }', { equipoId }); },
    async competitions() {
      return (await run(`query CompeticionesCampus { torneos { torneoId nombre deporte categoria descripcion estado iniciaEn terminaEn sede creadoPor } }`)).torneos;
    },
    async competition(id) {
      return (await run(`query CompeticionCampus($id: ID!) { torneo(id: $id) { torneoId nombre deporte categoria descripcion estado iniciaEn terminaEn sede creadoPor participantes { id torneoId equipoId registradoPor } partidos { partidoId torneoId equipoLocalId equipoVisitanteId iniciaEn sede estado marcadorLocal marcadorVisitante resultadoRegistradoPor } } }`, { id })).torneo;
    },
    async competitionMatches(torneoId) {
      return (await run(`query PartidosCampus($torneoId: ID!) { partidosDeTorneo(torneoId: $torneoId) { partidoId torneoId equipoLocalId equipoVisitanteId iniciaEn sede estado marcadorLocal marcadorVisitante resultadoRegistradoPor } }`, { torneoId })).partidosDeTorneo;
    },
    async competitionResults(torneoId, equipoId = null) {
      return (await run(`query ResultadosCampus($torneoId: ID!, $equipoId: ID) { resultadosDeTorneo(torneoId: $torneoId, equipoId: $equipoId) { partidoId torneoId equipoLocalId equipoVisitanteId iniciaEn sede estado marcadorLocal marcadorVisitante } }`, { torneoId, equipoId })).resultadosDeTorneo;
    },
    async createTournament(input) { return (await run(`mutation CrearTorneoCampus($input: CrearTorneoInput!) { crearTorneo(input: $input) { torneoId nombre deporte categoria descripcion estado iniciaEn terminaEn sede creadoPor } }`, { input })).crearTorneo; },
    async updateTournament(input) { return (await run(`mutation ActualizarTorneoCampus($input: ActualizarTorneoInput!) { actualizarTorneo(input: $input) { torneoId nombre deporte categoria descripcion estado iniciaEn terminaEn sede creadoPor } }`, { input })).actualizarTorneo; },
    async setTournamentState(torneoId, estado) { return (await run(`mutation EstadoTorneoCampus($torneoId: ID!, $estado: EstadoTorneo!) { cambiarEstadoTorneo(torneoId: $torneoId, estado: $estado) { torneoId estado } }`, { torneoId, estado })).cambiarEstadoTorneo; },
    async addTournamentTeam(torneoId, equipoId) { return (await run(`mutation ParticipanteTorneoCampus($torneoId: ID!, $equipoId: ID!) { registrarParticipanteTorneo(torneoId: $torneoId, equipoId: $equipoId) { id torneoId equipoId registradoPor } }`, { torneoId, equipoId })).registrarParticipanteTorneo; },
    async removeTournamentTeam(torneoId, equipoId) { return (await run(`mutation RetirarParticipanteCampus($torneoId: ID!, $equipoId: ID!) { retirarParticipanteTorneo(torneoId: $torneoId, equipoId: $equipoId) { id torneoId equipoId registradoPor } }`, { torneoId, equipoId })).retirarParticipanteTorneo; },
    async createMatch(input) { return (await run(`mutation CrearPartidoCampus($input: CrearPartidoInput!) { crearPartido(input: $input) { partidoId torneoId equipoLocalId equipoVisitanteId iniciaEn sede estado marcadorLocal marcadorVisitante } }`, { input })).crearPartido; },
    async updateMatch(input) { return (await run(`mutation ActualizarPartidoCampus($input: ActualizarPartidoInput!) { actualizarPartido(input: $input) { partidoId torneoId equipoLocalId equipoVisitanteId iniciaEn sede estado marcadorLocal marcadorVisitante } }`, { input })).actualizarPartido; },
    async recordResult(input) { return (await run(`mutation ResultadoPartidoCampus($input: ResultadoPartidoInput!) { registrarResultado(input: $input) { partidoId torneoId estado marcadorLocal marcadorVisitante } }`, { input })).registrarResultado; },
  };
}
