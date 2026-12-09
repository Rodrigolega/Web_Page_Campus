import { test } from "node:test";
import { strict as assert } from "node:assert";
import { productosDemo } from "./publicContent.js";
import { estudiantesDemo } from "./academicDemo.js";
import { actualizarEstadoPedido, crearPedido, navegarTienda, pedidosDeEstudiante, prepararLineas } from "./shopDemo.js";

test("el detalle y el retorno conservan la navegación de tienda", () => {
  const catalogo = { pantalla: "catalogo", productoId: null };
  const detalle = navegarTienda(catalogo, { tipo: "detalle", productoId: productosDemo[0].id }, productosDemo);
  assert.equal(detalle.pantalla, "detalle");
  assert.equal(productosDemo.find((p) => p.id === detalle.productoId).nombre, "Playera Campus Hub");
  assert.deepEqual(navegarTienda(detalle, { tipo: "detalle", productoId: "inexistente" }, productosDemo), detalle);
  assert.deepEqual(navegarTienda(detalle, { tipo: "catalogo" }, productosDemo), catalogo);
  assert.equal(navegarTienda(detalle, { tipo: "resumen" }, productosDemo).pantalla, "resumen");
});

test("pedido compartido relaciona estudiante, productos, variantes y estado", () => {
  const estudiante = { rol: "estudiante", estudianteId: estudiantesDemo[0].id };
  const otro = { rol: "estudiante", estudianteId: estudiantesDemo[1].id };
  const admin = { rol: "admin" };
  const lineas = [{ productoId: "playera-campus", variante: "M", cantidad: 2 }, { productoId: "termo-campus", variante: "Azul", cantidad: 1 }];
  assert.throws(() => prepararLineas(productosDemo, []), /al menos un producto/);
  for (const cantidad of [0, -1, 1.5, 100, NaN]) assert.throws(() => prepararLineas(productosDemo, [{ ...lineas[0], cantidad }]), /cantidad/);
  assert.throws(() => prepararLineas(productosDemo, [{ ...lineas[0], variante: "inválida" }]), /variante/);
  assert.throws(() => prepararLineas(productosDemo, [lineas[0], lineas[0]]), /dupliques/);
  assert.throws(() => crearPedido([], productosDemo, estudiantesDemo, admin, lineas, "F1", "2027-01-01T10:00:00Z"), /estudiante/);
  let pedidos = crearPedido([], productosDemo, estudiantesDemo, estudiante, lineas, "F1", "2027-01-01T10:00:00Z");
  assert.equal(pedidos[0].estudianteId, estudiante.estudianteId);
  assert.deepEqual(pedidos[0].items.map((item) => item.productoId), ["playera-campus", "termo-campus"]);
  assert.equal(pedidos[0].totalCentavos, 75000);
  assert.equal(pedidosDeEstudiante(pedidos, otro).length, 0);
  assert.throws(() => crearPedido(pedidos, productosDemo, estudiantesDemo, estudiante, lineas, "F1", "2027-01-01T10:00:00Z"), /folio/);
  assert.throws(() => actualizarEstadoPedido(pedidos, estudiante, "F1", "Entregado"), /rol/);
  assert.throws(() => actualizarEstadoPedido(pedidos, admin, "F1", "desconocido"), /estado/);
  pedidos = actualizarEstadoPedido(pedidos, admin, "F1", "En preparación");
  assert.equal(pedidosDeEstudiante(pedidos, estudiante)[0].estado, "En preparación");
  pedidos = actualizarEstadoPedido(pedidos, admin, "F1", "Entregado");
  assert.equal(pedidosDeEstudiante(pedidos, estudiante)[0].estado, "Entregado");
  assert.equal(pedidos[0].items.length, 2);
});
