import test from 'node:test';
import assert from 'node:assert/strict';
import { createAdminRepository } from './adminRepository.js';

test('administración usa la sesión y envía roles y permisos al contrato existente', async () => {
  const calls = []; const session = { getSession: () => ({ token: 'token', usuario: { rol: 'admin' } }) };
  const repo = createAdminRepository(async (query, variables, options) => { calls.push({ query, variables, options }); return { cambiarRolUsuario: { id: 'u', rol: 'PROFESOR' }, cambiarPermisosCoordinador: { id: 'c', permisos: ['DEPORTES'] } }; }, session);
  await repo.changeRole('u', 'PROFESOR'); await repo.changePermissions('c', ['DEPORTES']);
  assert.deepEqual(calls[0].variables, { userId: 'u', nuevoRol: 'PROFESOR' });
  assert.deepEqual(calls[1].variables, { id: 'c', permisos: ['DEPORTES'] });
  assert.equal(calls[0].options.token, 'token');
});
test('otro rol no envía operaciones administrativas', async () => {
  let sent = false; const repo = createAdminRepository(async () => { sent = true; }, { getSession: () => ({ usuario: { rol: 'estudiante' } }) });
  await assert.rejects(repo.users(), { code: 'FORBIDDEN' }); assert.equal(sent, false);
});
