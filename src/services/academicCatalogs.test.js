import test from 'node:test';
import assert from 'node:assert/strict';
import { createAcademicRepository } from './academicRepository.js';
import { catalogInput, academicErrorMessage, saveAndReloadCatalogs } from './academicAdminForms.js';
const admin = { token: 'test-only', usuario: { id: 'a', rol: 'admin' } };
for (const [kind, entity] of [['carreras', 'Carrera'], ['materias', 'Materia'], ['periodos', 'Periodo'], ['planes', 'PlanAcademico']]) {
  test(`${kind}: consulta y guarda con contratos y sesión real`, async () => {
    const calls = [];
    const repo = createAcademicRepository(async (...args) => { calls.push(args); return {}; }, { getSession: () => admin });
    await repo.adminCatalogs();
    await repo.saveCatalog(kind, { nombre: 'Nombre' });
    await repo.saveCatalog(kind, { nombre: 'Editado' }, 'id');
    assert.match(calls[1][0], new RegExp(`crear${entity}`));
    assert.match(calls[2][0], new RegExp(`actualizar${entity}`));
    assert.equal(calls[2][1].id, 'id');
    assert.equal(calls[2][2].token, admin.token);
  });
}
test('catálogos rechazan demo, estudiantes y sesiones cambiadas sin fallback', async () => {
  for (const current of [null, { usuario: { rol: 'estudiante' } }]) {
    const repo = createAcademicRepository(() => assert.fail('No debe consultar'), { getSession: () => current });
    await assert.rejects(repo.adminCatalogs(), (e) => e.code === 'FORBIDDEN');
    await assert.rejects(repo.saveCatalog('carreras', { nombre: 'Carrera' }), (e) => e.code === 'FORBIDDEN');
  }
  let current = admin;
  const repo = createAcademicRepository(async () => { current = null; return {}; }, { getSession: () => current });
  await assert.rejects(repo.adminCatalogs(), (e) => e.code === 'SESSION_INVALIDATED');
});
test('asignaciones de planes usan sus propias operaciones y propagan errores', async () => {
  const calls = [];
  const repo = createAcademicRepository(async (doc) => { calls.push(doc); return {}; }, { getSession: () => admin });
  await repo.savePlanSubject('p', {});
  await repo.savePlanSubject('p', {}, 'a');
  assert.match(calls[0], /agregarMateriaAPlan/);
  assert.match(calls[1], /actualizarMateriaDePlan/);
  const failing = createAcademicRepository(async () => { throw new Error('Servidor no disponible'); }, { getSession: () => admin });
  await assert.rejects(failing.saveCatalog('periodos', {}), /Servidor no disponible/);
});

test('formularios validan nombre, créditos, fechas, carreras y periodo', () => {
  assert.throws(() => catalogInput('carreras', { nombre: ' ' }), /nombre/);
  assert.throws(() => catalogInput('materias', { nombre: 'Álgebra', creditos: -1 }), /créditos/);
  assert.throws(() => catalogInput('periodos', { nombre: 'Otoño', fechaInicio: '2027-12-01', fechaFin: '2027-08-01' }), /fechas/);
  assert.throws(() => catalogInput('planes', { nombre: 'Plan', carreraIds: [] }), /carrera/);
  assert.throws(() => catalogInput('planes', { nombre: 'Plan', carreraIds: ['c'] }), /periodo/);
  assert.deepEqual(catalogInput('planes', { nombre: 'Plan', carreraIds: ['c'], periodoId: 'original' }, 'p'), { nombre: 'Plan', carreraIds: ['c'] });
});

for (const kind of ['carreras', 'materias', 'periodos', 'planes']) {
  test(`${kind}: guardar recarga datos; distingue fallo de escritura y de lectura posterior`, async () => {
    const sequence = [];
    const repository = { adminCatalogs: async () => { sequence.push('read'); return { [kind]: [{ id: 'saved' }] }; } };
    const result = await saveAndReloadCatalogs(repository, async () => { sequence.push('write'); return { id: 'saved' }; });
    assert.deepEqual(sequence, ['write', 'read']);
    assert.equal(result.data[kind][0].id, 'saved');
    sequence.length = 0;
    await assert.rejects(saveAndReloadCatalogs(repository, async () => { throw new Error('Rechazado'); }), /Rechazado/);
    assert.deepEqual(sequence, []);
    await assert.rejects(saveAndReloadCatalogs({ adminCatalogs: async () => { throw new Error('Sin conexión'); } }, async () => ({})), /Se guardó/);
  });
}

test('muestra errores de dominio y no detalles internos de persistencia', () => {
  assert.equal(academicErrorMessage({ message: 'Error', details: [{ message: 'Nombre duplicado', extensions: { code: 'CONFLICT' } }] }), 'Nombre duplicado');
  assert.equal(academicErrorMessage({ message: 'Error', details: [{ message: 'Detalle interno', extensions: { code: 'INTERNAL_SERVER_ERROR' } }] }), 'Error');
});

test('si falla recargar después de crear conserva el identificador persistido para no crear duplicados', async () => {
  const saved = { crearCarrera: { id: 'carrera-creada', nombre: 'Ingeniería' } };
  await assert.rejects(saveAndReloadCatalogs({ adminCatalogs: async () => { throw new Error('Lectura fallida'); } }, async () => saved), (error) => {
    assert.equal(error.saved.crearCarrera.id, 'carrera-creada');
    assert.match(error.message, /Se guardó/);
    return true;
  });
});
