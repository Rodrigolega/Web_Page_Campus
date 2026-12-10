import { IntegrationError } from './errors.js';
export function createNewsRepository(execute, session) {
  async function run(query, variables = {}, auth = false) { const current = session.getSession(); const token = current?.token; if (auth && !token) throw new IntegrationError('UNAUTHENTICATED', 'Inicia sesión para administrar noticias.'); return execute(query, variables, { token }); }
  return {
    publicNews(categoria = null) { return run(`query NoticiasPublicasCampus($categoria: String) { noticiasPublicadas(categoria: $categoria) { id titulo resumen contenido categoria imagen estado destacada autorId fechaNoticia fechaPublicacion } }`, { categoria }).then((data) => data.noticiasPublicadas); },
    publicDetail(id) { return run(`query NoticiaPublicaCampus($id: ID!) { noticiaPublicada(id: $id) { id titulo resumen contenido categoria imagen estado destacada autorId fechaNoticia fechaPublicacion } }`, { id }).then((data) => data.noticiaPublicada); },
    adminNews() { return run(`query NoticiasAdminCampus { noticias { id titulo resumen contenido categoria imagen estado destacada autorId fechaNoticia fechaPublicacion } }`, {}, true).then((data) => data.noticias); },
    create(input) { return run(`mutation CrearNoticiaCampus($input: NoticiaInput!) { crearNoticia(input: $input) { id titulo resumen contenido categoria imagen estado destacada fechaNoticia fechaPublicacion } }`, { input }, true).then((data) => data.crearNoticia); },
    update(input) { return run(`mutation ActualizarNoticiaCampus($input: ActualizarNoticiaInput!) { actualizarNoticia(input: $input) { id titulo resumen contenido categoria imagen estado destacada fechaNoticia fechaPublicacion } }`, { input }, true).then((data) => data.actualizarNoticia); },
    state(id, estado) { return run(`mutation EstadoNoticiaCampus($id: ID!, $estado: EstadoNoticia!) { cambiarEstadoNoticia(id: $id, estado: $estado) { id estado fechaPublicacion } }`, { id, estado }, true).then((data) => data.cambiarEstadoNoticia); },
    archive(id) { return run(`mutation ArchivarNoticiaCampus($id: ID!) { archivarNoticia(id: $id) { id estado } }`, { id }, true).then((data) => data.archivarNoticia); }
  };
}
