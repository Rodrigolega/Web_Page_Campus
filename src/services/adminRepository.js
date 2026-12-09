import { IntegrationError } from './errors.js';
export function createAdminRepository(execute, session) {
  async function run(query, variables = {}) {
    const current = session.getSession();
    if (String(current?.usuario.rol || '').toUpperCase() !== 'ADMIN') throw new IntegrationError('FORBIDDEN', 'Solo un administrador puede gestionar usuarios.');
    const result = await execute(query, variables, { token: current.token });
    if (session.getSession()?.token !== current.token) throw new IntegrationError('SESSION_INVALIDATED', 'La sesión cambió durante la operación.');
    return result;
  }
  return {
    async users() { return run('query AdministracionUsuarios { allUsuarios { id matricula nombre apellido email rol activo } roles { id nombre } coordinadores { id nombre permisos } }'); },
    async createUser(input) { return (await run('mutation RegistrarUsuarioAdmin($matricula: String!, $nombre: String!, $apellido: String!, $email: String!, $password: String!, $rol: String) { registrarUsuario(matricula: $matricula, nombre: $nombre, apellido: $apellido, email: $email, password: $password, rol: $rol) { id matricula nombre apellido email rol activo } }', input)).registrarUsuario; },
    async changeRole(userId, nuevoRol) { return (await run('mutation CambiarRolCampus($userId: ID!, $nuevoRol: String!) { cambiarRolUsuario(userId: $userId, nuevoRol: $nuevoRol) { id rol } }', { userId, nuevoRol })).cambiarRolUsuario; },
    async changePermissions(id, permisos) { return (await run('mutation PermisosCoordinadorCampus($id: ID!, $permisos: [Permiso!]!) { cambiarPermisosCoordinador(id: $id, permisos: $permisos) { id permisos } }', { id, permisos })).cambiarPermisosCoordinador; },
  };
}
