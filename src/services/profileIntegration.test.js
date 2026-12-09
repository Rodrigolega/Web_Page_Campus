import { test } from "node:test";
import assert from "node:assert/strict";
import { createIntegration } from "./integration.js";

const token = (id) => `eyJhbGciOiJIUzI1NiJ9.${Buffer.from(JSON.stringify({ id, exp: 9999999999 })).toString("base64url")}.signature`;
const users = { uno: { id: "id1", nombre: "Ana", apellido: "Paz", matricula: "111111", email: "uno@test.example", rol: "ESTUDIANTE", activo: true }, dos: { id: "id2", nombre: "Luis", apellido: "Sol", matricula: "222222", email: "dos@test.example", rol: "ESTUDIANTE", activo: true }, coordinador: { id: "id3", nombre: "Celia", apellido: "Rey", matricula: "333333", email: "tres@test.example", rol: "COORDINADOR", activo: true } };
const reply = (data, status = 200) => ({ ok: status === 200, status, json: async () => data });

function fixture({ missing = false } = {}) {
  const requests = [];
  const fetchImpl = async (_url, options) => {
    const request = JSON.parse(options.body);
    const actorId = Object.values(users).find((u) => options.headers.Authorization === `Bearer ${token(u.id)}`)?.id;
    requests.push({ ...request, actorId });
    if (request.query.includes("mutation Login")) {
      const user = users[request.variables.email];
      return user && request.variables.password === "valida" ? reply({ data: { login: { token: token(user.id), usuario: user } } }) : reply({ errors: [{ extensions: { code: "BAD_USER_INPUT" } }] }, 401);
    }
    if (request.query.includes("MisPermisos")) return reply({ data: { misPermisos: ["ACADEMICO"] } });
    if (request.query.includes("PerfilPropio")) {
      if (!actorId || actorId !== request.variables.usuarioId) return reply({ errors: [{ extensions: { code: "FORBIDDEN" } }] });
      return reply({ data: { perfilAcademico: missing ? null : { id: "perfil", usuarioId: actorId, carreraId: actorId === "id1" ? "c1" : "c2", semestre: actorId === "id1" ? 2 : 4, creditosAcumulados: 20 }, carreras: [{ id: "c1", nombre: "Ingeniería" }, { id: "c2", nombre: "Diseño" }] } });
    }
    if (request.query.includes("mutation Logout")) return reply({ data: { logout: true } });
    throw new Error("Operación no esperada");
  };
  return { integration: createIntegration({ mode: "real", url: "/graphql", fetchImpl }), requests };
}

test("login, identidad y perfiles propios de dos estudiantes", async () => {
  const { integration, requests } = fixture();
  const first = await integration.session.login("uno", "valida");
  assert.equal(first.usuario.id, "id1");
  assert.deepEqual(first.permisos, []);
  assert.equal((await integration.profile.ownProfile()).carrera, "Ingeniería");
  await integration.session.login("dos", "valida");
  assert.equal((await integration.profile.ownProfile()).carrera, "Diseño");
  assert.deepEqual(requests.filter((r) => r.query.includes("PerfilPropio")).map((r) => r.variables.usuarioId), ["id1", "id2"]);
});

test("credenciales incorrectas y perfil inexistente", async () => {
  const { integration } = fixture({ missing: true });
  await assert.rejects(integration.session.login("uno", "mala"), { status: 401 });
  assert.equal(integration.session.getSession(), null);
  await integration.session.login("uno", "valida");
  assert.equal(await integration.profile.ownProfile(), null);
});

test("permisos coordinador se consultan y el perfil no admite identidad ajena", async () => {
  const { integration, requests } = fixture();
  assert.deepEqual((await integration.session.login("coordinador", "valida")).permisos, ["ACADEMICO"]);
  await assert.rejects(integration.profile.ownProfile(), { code: "UNAUTHENTICATED" });
  await integration.session.login("uno", "valida");
  await integration.profile.ownProfile("id2");
  assert.equal(requests.at(-1).variables.usuarioId, "id1");
  await assert.rejects(integration.execute("query PerfilPropio($usuarioId: ID!) { perfilAcademico(usuarioId: $usuarioId) { id } }", { usuarioId: "id2" }), { code: "FORBIDDEN" });
});

test("logout revoca la sesión local y no permite consultar perfil", async () => {
  const { integration } = fixture();
  await integration.session.login("uno", "valida");
  let notified = 0;
  const unsubscribe = integration.session.subscribe(() => { notified += 1; });
  assert.equal(await integration.session.logout(), true);
  assert.equal(integration.session.getSession(), null);
  assert.equal(notified, 1);
  unsubscribe();
  await assert.rejects(integration.profile.ownProfile(), { code: "UNAUTHENTICATED" });
});
