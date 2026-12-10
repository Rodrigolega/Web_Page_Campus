import { IntegrationError } from './errors.js';

const fields = 'id nombre tipo edificio piso descripcion coordenadas { latitud longitud } activo';
export function createMapRepository(execute, session) {
  const run = (query, variables = {}, admin = false) => {
    const current = session.getSession();
    if (!current) throw new IntegrationError('UNAUTHENTICATED', 'Inicia sesión para consultar el mapa.');
    if (admin && current.usuario.rol !== 'admin') throw new IntegrationError('FORBIDDEN', 'Solo ADMIN puede administrar espacios.');
    return execute(query, variables, { token: current.token });
  };
  return {
    async list(filters = {}) { return (await run(`query EspaciosCampus($tipo: TipoEspacio, $activo: Boolean) { espacios(tipo: $tipo, activo: $activo) { ${fields} } }`, filters)).espacios; },
    async create(input) { return (await run(`mutation CrearEspacioCampus($input: CrearEspacioInput!) { crearEspacio(input: $input) { ${fields} } }`, { input }, true)).crearEspacio; },
    async activate(id) { return (await run(`mutation ActivarEspacioCampus($id: ID!) { activarEspacio(id: $id) { ${fields} } }`, { id }, true)).activarEspacio; },
    async deactivate(id) { return (await run(`mutation DesactivarEspacioCampus($id: ID!) { desactivarEspacio(id: $id) { ${fields} } }`, { id }, true)).desactivarEspacio;
    }
  };
}
