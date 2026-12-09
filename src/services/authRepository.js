const LOGIN = `mutation Login($email: String!, $password: String!) { login(email: $email, password: $password) { token usuario { id matricula nombre apellido email rol activo } } }`;
const LOGOUT = `mutation Logout { logout }`;
const PERMISSIONS = `query MisPermisos { misPermisos }`;
const REGISTER = `mutation RegistrarUsuario($matricula: String!, $nombre: String!, $apellido: String!, $email: String!, $password: String!) { registrarUsuario(matricula: $matricula, nombre: $nombre, apellido: $apellido, email: $email, password: $password) { id matricula nombre apellido email rol activo } }`;

export function createAuthRepository(execute) {
  return {
    async login(email, password) { return (await execute(LOGIN, { email, password }, { authenticated: false })).login; },
    async register(input) { return (await execute(REGISTER, input, { authenticated: false })).registrarUsuario; },
    async logout(token) { return (await execute(LOGOUT, {}, { token })).logout; },
    async permissions(token) { return (await execute(PERMISSIONS, {}, { token })).misPermisos; },
  };
}
