import { IntegrationError } from "./errors.js";

const OVERVIEW = `query ResumenAcademico($alumnoId: ID!) { periodos { id nombre fechaInicio fechaFin } materias { id nombre creditos } asignaciones { id materiaId profesorId periodoId grupo } inscripciones(alumnoId: $alumnoId) { id alumnoId asignacionMateriaId estado } }`;
const GRADES = `query CalificacionesPropias($inscripcionId: ID!) { calificaciones(inscripcionId: $inscripcionId) { id inscripcionId valor fechaRegistro } }`;
const SCHEDULE = `query HorarioPropio($periodoId: ID!) { miHorario(periodoId: $periodoId) { id asignacionMateriaId materia grupo dia horaInicio horaFin aula } }`;
const GROUPS = `query GruposDocente { asignaciones { id materiaId profesorId periodoId grupo } materias { id nombre creditos } periodos { id nombre } }`;
const ROSTER = `query InscritosGrupo($id: ID!) { inscripcionesDeAsignacion(asignacionMateriaId: $id) { id alumnoId asignacionMateriaId estado } alumnosDeAsignacion(asignacionMateriaId: $id) { id nombre matricula } sesionesDeAsignacion(asignacionMateriaId: $id) { id asignacionMateriaId fecha } }`;
const ATTENDANCE = `query AsistenciasAlumno($id: ID!) { asistenciasDeInscripcion(inscripcionId: $id) { id inscripcionId sesionId estado fecha } }`;
const SAVE_ATTENDANCE = `mutation GuardarAsistencia($input: AsistenciaClaseInput!) { registrarAsistenciaClase(input: $input) { id sesionId inscripcionId estado } }`;
const SAVE_GRADE = `mutation GuardarCalificacion($input: CalificacionInput!) { registrarCalificacion(input: $input) { id inscripcionId valor fechaRegistro } }`;
const ADMIN_ASSIGNMENTS = `query AsignacionesAdmin { asignaciones { id grupo materiaId profesorId periodoId } materias { id nombre } profesores { id nombre } }`;
const CHANGE_TEACHER = `mutation CambiarProfesor($id: ID!, $profesorId: ID!) { cambiarProfesorAsignacion(id: $id, profesorId: $profesorId) { id profesorId } }`;

export function createAcademicRepository(execute, session) {
  async function teacherExecute(document, input) {
    const current = session.getSession();
    if (!current || !['profesor', 'admin'].includes(current.usuario.rol)) throw new IntegrationError('FORBIDDEN', 'No tienes permiso para registrar información docente.');
    const result = await execute(document, { input }, { token: current.token });
    if (session.getSession()?.token !== current.token) throw new IntegrationError('SESSION_INVALIDATED', 'La sesión cambió durante la operación.');
    return result;
  }
  async function adminExecute(document, variables = {}) {
    const current = session.getSession();
    if (current?.usuario.rol !== 'admin') throw new IntegrationError('FORBIDDEN', 'Solo ADMIN puede administrar los catálogos.');
    const result = await execute(document, variables, { token: current.token });
    if (session.getSession()?.token !== current.token) throw new IntegrationError('SESSION_INVALIDATED', 'La sesión cambió durante la operación.');
    return result;
  }
  const catalogs = {
    carreras: ['Carrera', 'CarreraInput', 'id nombre'],
    materias: ['Materia', 'MateriaInput', 'id nombre creditos'],
    periodos: ['Periodo', 'PeriodoInput', 'id nombre fechaInicio fechaFin'],
    planes: ['PlanAcademico', 'PlanAcademicoInput', 'id nombre'],
  };
  return {
    async scholarshipFile(alumnoId = null) {
      const current = session.getSession();
      const id = alumnoId || current?.usuario.id;
      if (current?.usuario.rol === 'estudiante' && String(id) !== String(current.usuario.id)) throw new IntegrationError('FORBIDDEN', 'Solo puedes consultar tu propio expediente.');
      if (!current || !id) throw new IntegrationError('UNAUTHENTICATED', 'Se necesita una sesión para consultar becas.');
      const data = await execute(`query ExpedienteBecaCampus($alumnoId: ID!) { expedienteBeca(alumnoId: $alumnoId) { totalHoras beneficiario { id alumnoId periodoId metaHoras estado asignadoPor } horas { id alumnoId periodoId horas concepto } } }`, { alumnoId: id }, { token: current.token });
      return data.expedienteBeca;
    },
    async scholarshipBeneficiaries() {
      const current = session.getSession();
      if (!current || !['coordinador', 'admin'].includes(current.usuario.rol)) throw new IntegrationError('FORBIDDEN', 'No tienes permiso para consultar beneficiarios.');
      return (await execute(`query BeneficiariosBecaCampus { beneficiariosBeca { id alumnoId periodoId metaHoras estado asignadoPor } }`, {}, { token: current.token })).beneficiariosBeca;
    },
    async assignScholarshipBeneficiary(input) {
      const current = session.getSession();
      if (!current || !['coordinador', 'admin'].includes(current.usuario.rol)) throw new IntegrationError('FORBIDDEN', 'No tienes permiso para asignar beneficiarios.');
      return (await execute(`mutation AsignarBeneficiarioBecaCampus($input: BeneficiarioBecaInput!) { asignarBeneficiarioBeca(input: $input) { id alumnoId periodoId metaHoras estado asignadoPor } }`, { input }, { token: current.token })).asignarBeneficiarioBeca;
    },
    async registerScholarshipHours(input) {
      const current = session.getSession();
      if (!current || !['coordinador', 'admin'].includes(current.usuario.rol)) throw new IntegrationError('FORBIDDEN', 'No tienes permiso para registrar horas becarias.');
        const data = await execute(`mutation RegistrarHorasBecarias($input: HorasInput!) { registrarHorasBecarias(input: $input) { id alumnoId periodoId horas concepto } }`, { input }, { token: current.token });
        if (data?.registrarHorasBecarias) return data.registrarHorasBecarias;
      throw new IntegrationError('UNAVAILABLE', 'El registro de horas requiere una asistencia verificable y aún no está habilitado.');
    },
    adminCatalogs() {
      return adminExecute(`query CatalogosAcademicos { carreras { id nombre } materias { id nombre creditos } periodos { id nombre fechaInicio fechaFin } profesores { id nombre } planesAcademicos { id nombre periodo { id nombre } carreras { id nombre } materias { id materia { id nombre } profesorId profesor carreras { id nombre } bloques { diaSemana horaInicio horaFin aula } } } }`);
    },
    saveCatalog(kind, input, id) {
      if (!Object.hasOwn(catalogs, kind)) throw new IntegrationError('INVALID_INPUT', 'Catálogo inválido.');
      const [entity, creationInput, fields] = catalogs[kind];
      const operation = `${id ? 'actualizar' : 'crear'}${entity}`;
      const inputType = id && kind === 'planes' ? 'ActualizarPlanAcademicoInput' : creationInput;
      return adminExecute(`mutation GuardarCatalogo($input: ${inputType}!${id ? ', $id: ID!' : ''}) { ${operation}(${id ? 'id: $id, ' : ''}input: $input) { ${fields} } }`, { input, ...(id ? { id } : {}) });
    },
    savePlanSubject(planId, input, id) {
      return id
        ? adminExecute(`mutation EditarMateriaPlan($id: ID!, $input: ActualizarMateriaDePlanInput!) { actualizarMateriaDePlan(id: $id, input: $input) { id } }`, { id, input })
        : adminExecute(`mutation AgregarMateriaPlan($planId: ID!, $input: MateriaDePlanInput!) { agregarMateriaAPlan(planId: $planId, input: $input) { id } }`, { planId, input });
    },
    async adminAssignments() {
      const current = session.getSession();
      if (current?.usuario.rol !== "admin") throw new IntegrationError("FORBIDDEN", "Solo ADMIN puede administrar asignaciones.");
      const data = await execute(ADMIN_ASSIGNMENTS, {}, { token: current.token });
      if (session.getSession()?.token !== current.token) throw new IntegrationError("SESSION_INVALIDATED", "La sesión cambió durante la consulta.");
      return data;
    },
    async adminStudentProfile(usuarioId) {
      return (await adminExecute(`query PerfilAlumnoAdmin($usuarioId: ID!) { perfilAcademico(usuarioId: $usuarioId) { usuarioId carreraId semestre creditosAcumulados calificacionGeneral } }`, { usuarioId })).perfilAcademico;
    },
    async saveGeneralGrade(profile, calificacionGeneral) {
      if (!Number.isFinite(calificacionGeneral) || calificacionGeneral < 0 || calificacionGeneral > 10) throw new IntegrationError('INVALID_INPUT', 'La calificación debe estar entre 0 y 10.');
      const { usuarioId, carreraId, semestre, creditosAcumulados } = profile;
      return (await adminExecute(`mutation GuardarCalificacionGeneral($input: PerfilAcademicoInput!) { guardarPerfilAcademico(input: $input) { usuarioId calificacionGeneral } }`, { input: { usuarioId, carreraId, semestre, creditosAcumulados, calificacionGeneral } })).guardarPerfilAcademico;
    },
    async changeTeacher(id, profesorId) {
      return adminExecute(CHANGE_TEACHER, { id, profesorId });
    },
    async teacherGroups() {
      const current = session.getSession();
      if (!current || !["profesor", "admin"].includes(current.usuario.rol)) throw new IntegrationError("FORBIDDEN", "No tienes permiso para consultar grupos.");
      const data = await execute(GROUPS, {}, { token: current.token });
      if (session.getSession()?.token !== current.token) throw new IntegrationError("SESSION_INVALIDATED", "La sesión cambió durante la consulta.");
      return data;
    },
    async teacherRoster(id) {
      const current = session.getSession();
      if (!current || !["profesor", "admin"].includes(current.usuario.rol)) throw new IntegrationError("FORBIDDEN", "No tienes permiso para consultar el grupo.");
      const options = { token: current.token };
      const data = await execute(ROSTER, { id }, options);
      const rows = await Promise.all(data.inscripcionesDeAsignacion.map(async (i) => {
        const [grades, attendance] = await Promise.all([execute(GRADES, { inscripcionId: i.id }, options), execute(ATTENDANCE, { id: i.id }, options)]);
        return { ...i, identidad: data.alumnosDeAsignacion?.find((alumno) => alumno.id === i.alumnoId) ?? null, calificaciones: grades.calificaciones, asistencias: attendance.asistenciasDeInscripcion };
      }));
      if (session.getSession()?.token !== current.token) throw new IntegrationError("SESSION_INVALIDATED", "La sesión cambió durante la consulta.");
      return { rows, sesiones: data.sesionesDeAsignacion };
    },
    async saveAttendance(input) { return teacherExecute(SAVE_ATTENDANCE, input); },
    async saveGrade(input) { return teacherExecute(SAVE_GRADE, input); },
    async studentOverview() {
      const current = session.getSession();
      if (!current || current.usuario.rol !== "estudiante") throw new IntegrationError("UNAUTHENTICATED", "Se necesita una sesión de estudiante.");
      const options = { token: current.token };
      const ensureSession = () => { if (session.getSession()?.token !== current.token) throw new IntegrationError("SESSION_INVALIDATED", "La sesión cambió durante la consulta."); };
      const data = await execute(OVERVIEW, { alumnoId: current.usuario.id }, options);
      ensureSession();
      if (![data?.periodos, data?.materias, data?.asignaciones, data?.inscripciones].every(Array.isArray) || data.inscripciones.some((i) => String(i.alumnoId) !== current.usuario.id)) throw new IntegrationError("INVALID_RESPONSE", "Los datos académicos no corresponden a la sesión.");
      const [grades, schedules, attendance] = await Promise.all([
        Promise.all(data.inscripciones.map((inscripcion) => execute(GRADES, { inscripcionId: inscripcion.id }, options))),
        Promise.all(data.periodos.map((periodo) => execute(SCHEDULE, { periodoId: periodo.id }, options))),
        Promise.all(data.inscripciones.map((inscripcion) => execute(ATTENDANCE, { id: inscripcion.id }, options))),
      ]);
      ensureSession();
      return { ...data, calificaciones: grades.flatMap((item) => item.calificaciones), asistencias: attendance.flatMap((item) => item.asistenciasDeInscripcion), horarios: schedules.flatMap((item, index) => item.miHorario.map((row) => ({ ...row, periodoId: data.periodos[index].id }))) };
    },
  };
}
