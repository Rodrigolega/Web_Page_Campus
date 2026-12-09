import { createGraphQLTransport } from "./transport.js";

const GRAPHQL_URL = import.meta.env.VITE_API_URL;
const execute = createGraphQLTransport({ url: GRAPHQL_URL, getToken: () => localStorage.getItem("token") });

export async function queryGraphQL(query, variables = {}) {
  // Conserva la forma { data } usada por el componente legado.
  return { data: await execute(query, variables) };
}
