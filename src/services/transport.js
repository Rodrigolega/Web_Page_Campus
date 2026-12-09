import { IntegrationError } from "./errors.js";

export function createGraphQLTransport({ url, fetchImpl = globalThis.fetch, getToken = () => null, onUnauthenticated = () => {} }) {
  return async function execute(query, variables = {}, { token, authenticated = true } = {}) {
    if (!url || typeof fetchImpl !== "function") throw new IntegrationError("CONFIGURATION", "GraphQL no está configurado.");
    const credential = token === undefined ? (authenticated ? getToken() : null) : token;
    let response;
    try {
      response = await fetchImpl(url, { method: "POST", headers: { "Content-Type": "application/json", ...(credential ? { Authorization: `Bearer ${credential}` } : {}) }, body: JSON.stringify({ query, variables }) });
    } catch (cause) {
      throw new IntegrationError("NETWORK_ERROR", "No fue posible conectar con el servicio.", { cause });
    }
    let payload;
    try { payload = await response.json(); } catch { payload = null; }
    const errors = Array.isArray(payload?.errors) ? payload.errors : [];
    const authError = response.status === 401 || errors.some((error) => error.extensions?.code === "UNAUTHENTICATED");
    // Un error GraphQL aislado no debe cerrar una sesión válida: solo una respuesta
    // HTTP 401 confirma que el token fue rechazado por la capa de autenticación.
    if (response.status === 401 && credential) onUnauthenticated(credential);
    if (!response.ok) throw new IntegrationError(authError ? "UNAUTHENTICATED" : "HTTP_ERROR", "La petición al servicio falló.", { status: response.status, details: errors });
    if (errors.length) throw new IntegrationError(errors[0].extensions?.code || "GRAPHQL_ERROR", "La operación GraphQL falló.", { status: response.status, details: errors });
    if (!payload || !Object.hasOwn(payload, "data")) throw new IntegrationError("INVALID_RESPONSE", "El servicio devolvió una respuesta inválida.");
    return payload.data;
  };
}
