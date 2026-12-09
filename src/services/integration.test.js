import { test } from "node:test";
import assert from "node:assert/strict";
import { createGraphQLTransport } from "./transport.js";
import { createIntegration, integrationMode } from "./integration.js";
import { createRealSession, tokenExpiry } from "./session.js";
import { normalizePermissions, normalizeRole } from "./permissions.js";

const jwt = (exp) => `eyJhbGciOiJIUzI1NiJ9.${Buffer.from(JSON.stringify({ exp })).toString("base64url")}.signature`;
const user = (rol = "ESTUDIANTE") => ({ id: "123", nombre: "Ana", apellido: "Paz", matricula: "123456", email: "ana@example.test", rol, activo: true });
const reply = (body, status = 200) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

test("transporte entrega datos, variables y credencial", async () => {
  let request;
  const execute = createGraphQLTransport({ url: "/graphql", getToken: () => "abc", fetchImpl: async (_url, options) => { request = options; return reply({ data: { valor: 3 } }); } });
  assert.deepEqual(await execute("query Q { valor }", { id: "1" }), { valor: 3 });
  assert.equal(request.headers.Authorization, "Bearer abc");
  assert.deepEqual(JSON.parse(request.body).variables, { id: "1" });
  await execute("query Q { valor }", {}, { authenticated: false });
  assert.equal(request.headers.Authorization, undefined);
});

test("errores GraphQL, datos parciales y respuestas HTTP se informan", async () => {
  const gql = createGraphQLTransport({ url: "/", fetchImpl: async () => reply({ data: { parcial: true }, errors: [{ extensions: { code: "FORBIDDEN" } }] }) });
  await assert.rejects(gql("query { x }"), { code: "FORBIDDEN" });
  const http = createGraphQLTransport({ url: "/", fetchImpl: async () => reply({}, 503) });
  await assert.rejects(http("query { x }"), { code: "HTTP_ERROR", status: 503 });
  const network = createGraphQLTransport({ url: "/", fetchImpl: async () => { throw new Error("offline"); } });
  await assert.rejects(network("query { x }"), { code: "NETWORK_ERROR" });
});

test("sesión inexistente, tokens inválidos y expiración", async () => {
  let time = 1000;
  let token = "malformado";
  const session = createRealSession({ login: async () => ({ token, usuario: user() }), logout: async () => true }, { now: () => time });
  assert.equal(session.getSession(), null);
  assert.equal(await session.logout(), false);
  assert.equal(tokenExpiry("malformado"), null);
  await assert.rejects(session.login("a", "b"), { code: "INVALID_TOKEN" });
  token = jwt(1);
  await assert.rejects(session.login("a", "b"), { code: "INVALID_TOKEN" });
  token = jwt(2);
  assert.equal((await session.login("a", "b")).usuario.rol, "estudiante");
  time = 2000;
  assert.equal(session.getSession(), null);
});

test("permisos del coordinador proceden del backend y logout invalida", async () => {
  const token = jwt(100);
  let logoutToken;
  const session = createRealSession({ login: async () => ({ token, usuario: user("COORDINADOR") }), permissions: async (actual) => { assert.equal(actual, token); return ["DEPORTES", "ACADEMICO", "DEPORTES"]; }, logout: async (actual) => { logoutToken = actual; return true; } }, { now: () => 1000 });
  assert.deepEqual((await session.login("a", "b")).permisos, ["DEPORTES", "ACADEMICO"]);
  assert.equal(await session.logout(), true);
  assert.equal(logoutToken, token);
  assert.equal(session.getSession(), null);
  assert.equal(normalizeRole(" Becario "), "becario");
  assert.equal(normalizeRole("inexistente"), null);
  assert.deepEqual(normalizePermissions([" deportes ", "INVENTADO", "DEPORTES"]), ["DEPORTES"]);
});

test("modo demo no crea transporte y modo real no usa fuente demo", async () => {
  assert.deepEqual(createIntegration(), { mode: "demo", session: null, execute: null });
  assert.throws(() => integrationMode("otro"), { code: "CONFIGURATION" });
  assert.throws(() => createIntegration({ mode: "real" }), { code: "CONFIGURATION" });
  const token = jwt(100);
  const calls = [];
  const integration = createIntegration({ mode: "real", url: "/graphql", now: () => 1000, fetchImpl: async (_url, options) => { calls.push(options); return reply({ data: { login: { token, usuario: user() } } }); } });
  await integration.session.login("a", "b");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].headers.Authorization, undefined);
  assert.equal(integration.session.getToken(), token);
});

test("401 invalida sesión vigente y no una sesión posterior", async () => {
  const first = jwt(100), second = jwt(101);
  let token = first;
  let resolveRequest;
  const integration = createIntegration({ mode: "real", url: "/", now: () => 1000, fetchImpl: async (_url, options) => {
    if (JSON.parse(options.body).query.includes("mutation Login")) return reply({ data: { login: { token, usuario: user() } } });
    return new Promise((resolve) => { resolveRequest = resolve; });
  } });
  await integration.session.login("a", "b");
  const pending = integration.execute("query { x }");
  token = second;
  await integration.session.login("a", "b");
  resolveRequest(reply({}, 401));
  await assert.rejects(pending, { code: "UNAUTHENTICATED" });
  assert.equal(integration.session.getToken(), second);
  const pendingCurrent = integration.execute("query { x }");
  resolveRequest(reply({}, 401));
  await assert.rejects(pendingCurrent, { code: "UNAUTHENTICATED" });
  assert.equal(integration.session.getSession(), null);
});
