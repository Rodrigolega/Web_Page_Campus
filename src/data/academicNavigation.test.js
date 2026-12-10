import { test } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

test("navegación docente conserva asistencia y no ofrece registrar calificaciones", async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });
  try {
    const { DemoProvider } = await server.ssrLoadModule("/src/data/DemoContext.jsx");
    const { RoleWorkspace } = await server.ssrLoadModule("/src/components/RoleWorkspace.jsx");
    for (const realAcademic of [undefined, {}]) {
      const html = renderToStaticMarkup(React.createElement(DemoProvider, null, React.createElement(RoleWorkspace, { rol: "profesor", sesion: { rol: "profesor", profesorId: "profesor-demo" }, realAcademic })));
      for (const label of ["Mis grupos", "Mis materias", "Asistencia y horarios"]) assert.ok(html.includes(label), label);
      assert.ok(!html.includes('Alumnos y calificaciones'));
    }
  } finally { await server.close(); }
});

test('administración conserva asignaciones demo y muestra carga real sin datos demostrativos', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    const { DemoProvider } = await server.ssrLoadModule('/src/data/DemoContext.jsx');
    const { AcademicAssignments } = await server.ssrLoadModule('/src/components/AcademicAssignments.jsx');
    const render = (realAcademic) => renderToStaticMarkup(React.createElement(DemoProvider, null, React.createElement(AcademicAssignments, { sesion: { rol: 'admin' }, realAcademic })));
    const demo = render(undefined);
    assert.ok(demo.includes('Asignaciones compartidas'));
    assert.ok(!demo.includes('Catálogos académicos'));
    const real = render({});
    for (const label of ['Carreras', 'Materias', 'Periodos', 'Planes académicos', 'Cargando catálogos']) assert.ok(real.includes(label));
    assert.ok(!real.includes('Asignaciones compartidas'));
  } finally { await server.close(); }
});
