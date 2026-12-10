import { test } from "node:test";
import assert from "node:assert/strict";
import { createAcademicRepository } from "./academicRepository.js";

const session = (id = "alumno", rol = "estudiante") => ({ getSession: () => ({ token: "token", usuario: { id, rol } }) });

test('mutaciones académicas fijan la sesión y rechazan respuestas de una sesión anterior', async () => {
  for (const [method, args, rol] of [['saveGrade', [{ inscripcionId: 'i', valor: 8 }], 'profesor'], ['saveAttendance', [{}], 'profesor'], ['changeTeacher', ['g', 'p'], 'admin']]) {
    let current = { token: 'primera', usuario: { id: 'uno', rol } };
    let finish;
    const repo = createAcademicRepository(async (_, __, options) => {
      assert.equal(options.token, 'primera');
      return new Promise((resolve) => { finish = resolve; });
    }, { getSession: () => current });
    const pending = repo[method](...args);
    current = { token: 'segunda', usuario: { id: 'dos', rol } };
    finish({});
    await assert.rejects(pending, { code: 'SESSION_INVALIDATED' });
  }
});

test('docente sin sesión o con otro rol no envía escrituras', async () => {
  for (const current of [null, { usuario: { rol: 'estudiante' } }]) {
    const repo = createAcademicRepository(() => assert.fail('No debe enviar la petición'), { getSession: () => current });
    await assert.rejects(repo.saveGrade({}), { code: 'FORBIDDEN' });
    await assert.rejects(repo.saveAttendance({}), { code: 'FORBIDDEN' });
  }
});

test("información de estudiante usa la identidad de sesión y contratos existentes", async () => {
  const calls = [];
  const execute = async (query, variables) => {
    calls.push({ query, variables });
    if (query.includes("ResumenAcademico")) return { periodos: [{ id: "p" }], materias: [{ id: "m" }], asignaciones: [{ id: "a", materiaId: "m", periodoId: "p" }], inscripciones: [{ id: "i", alumnoId: "alumno", asignacionMateriaId: "a" }] };
    if (query.includes("CalificacionesPropias")) return { calificaciones: [{ inscripcionId: "i", valor: 9 }] };
    if (query.includes("HorarioPropio")) return { miHorario: [{ id: "h" }] };
    if (query.includes("AsistenciasAlumno")) return { asistenciasDeInscripcion: [{ id: "s", inscripcionId: "i", fecha: "2026-12-08", estado: "PRESENTE" }] };
    throw new Error("Operación inesperada");
  };
  const data = await createAcademicRepository(execute, session()).studentOverview("otro");
  assert.equal(calls[0].variables.alumnoId, "alumno");
  assert.equal(data.calificaciones[0].valor, 9);
  assert.equal(data.horarios[0].periodoId, "p");
  assert.equal(data.asistencias[0].fecha, "2026-12-08");
});

test("rechaza datos ajenos y roles no autorizados", async () => {
  const execute = async () => ({ periodos: [], materias: [], asignaciones: [], inscripciones: [{ alumnoId: "otro" }] });
  await assert.rejects(createAcademicRepository(execute, session()).studentOverview(), { code: "INVALID_RESPONSE" });
  await assert.rejects(createAcademicRepository(execute, session("x", "becario")).teacherGroups(), { code: "FORBIDDEN" });
});

test("docente consulta grupo y registra calificación y asistencia por fecha", async () => {
  const calls = [];
  const execute = async (query, variables) => {
    calls.push({ query, variables });
    if (query.includes("GruposDocente")) return { asignaciones: [{ id: "g" }], materias: [], periodos: [] };
    if (query.includes("InscritosGrupo")) return { inscripcionesDeAsignacion: [{ id: "i", alumnoId: "a" }], alumnosDeAsignacion: [{ id: "a", nombre: "Ana" }], sesionesDeAsignacion: [] };
    if (query.includes("CalificacionesPropias")) return { calificaciones: [] };
    if (query.includes("AsistenciasAlumno")) return { asistenciasDeInscripcion: [] };
    return {};
  };
  const repo = createAcademicRepository(execute, session("docente", "profesor"));
  assert.equal((await repo.teacherGroups()).asignaciones[0].id, "g");
  assert.equal((await repo.teacherRoster("g")).rows[0].alumnoId, "a");
  assert.equal((await repo.teacherRoster("g")).rows[0].identidad.nombre, "Ana");
  await repo.saveGrade({ inscripcionId: "i", valor: 8 });
  await repo.saveAttendance({ asignacionMateriaId: "g", inscripcionId: "i", fecha: "2026-12-08", estado: "PRESENTE" });
  assert.equal(calls.at(-1).variables.input.fecha, "2026-12-08");
  assert.ok(calls.some((call) => call.query.includes("registrarCalificacion")));
});

test("administración académica verifica rol y envía la asignación", async () => {
  const calls = [];
  const execute = async (query, variables) => { calls.push({ query, variables }); return { asignaciones: [], materias: [], profesores: [] }; };
  const admin = createAcademicRepository(execute, session("admin", "admin"));
  await admin.adminAssignments();
  await admin.changeTeacher("grupo", "docente");
  assert.deepEqual(calls.at(-1).variables, { id: "grupo", profesorId: "docente" });
  await assert.rejects(createAcademicRepository(execute, session("docente", "profesor")).changeTeacher("grupo", "otro"), { code: "FORBIDDEN" });
});
