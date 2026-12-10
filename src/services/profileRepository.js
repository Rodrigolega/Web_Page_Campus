import { IntegrationError } from "./errors.js";

const PROFILE = `query PerfilPropio($usuarioId: ID!) { perfilAcademico(usuarioId: $usuarioId) { id usuarioId carreraId semestre creditosAcumulados calificacionGeneral } carreras { id nombre } }`;

export function createProfileRepository(execute, session) {
  return {
    async ownProfile() {
      const snapshot = session.getSession();
      if (!snapshot || snapshot.usuario.rol !== "estudiante") throw new IntegrationError("UNAUTHENTICATED", "Se necesita una sesión de estudiante.");
      const { perfilAcademico, carreras } = await execute(PROFILE, { usuarioId: snapshot.usuario.id }, { token: snapshot.token });
      if (session.getSession()?.token !== snapshot.token) throw new IntegrationError("SESSION_INVALIDATED", "La sesión cambió durante la consulta.");
      if (perfilAcademico === null) return null;
      if (!perfilAcademico || String(perfilAcademico.usuarioId) !== snapshot.usuario.id || !Array.isArray(carreras)) throw new IntegrationError("INVALID_RESPONSE", "El perfil recibido no coincide con la identidad.");
      const carrera = carreras.find((item) => String(item.id) === String(perfilAcademico.carreraId));
      return { semestre: perfilAcademico.semestre, creditosAcumulados: perfilAcademico.creditosAcumulados, calificacionGeneral: perfilAcademico.calificacionGeneral ?? null, carrera: carrera?.nombre ?? null };
    },
  };
}
