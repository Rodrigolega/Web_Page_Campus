import { permitePedido } from "./authDemo.js";

export const estadosPedido = ["Recibido", "En preparación", "Listo para entregar", "Entregado"];
export const dinero = (centavos) => new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(centavos / 100);

export function navegarTienda(vista, accion, productos) {
  if (accion.tipo === "detalle") return productos.some((p) => p.id === accion.productoId) ? { pantalla: "detalle", productoId: accion.productoId } : vista;
  if (accion.tipo === "catalogo") return { pantalla: "catalogo", productoId: null };
  if (accion.tipo === "resumen") return { pantalla: "resumen", productoId: null };
  return vista;
}

export function prepararLineas(productos, lineas) {
  if (!Array.isArray(lineas) || !lineas.length) throw new Error("Agrega al menos un producto al pedido.");
  const claves = new Set();
  return lineas.map((linea) => {
    const producto = productos.find((p) => p.id === linea.productoId);
    const clave = `${linea.productoId}:${linea.variante}`;
    if (!producto || !producto.variantes.includes(linea.variante) || !Number.isSafeInteger(linea.cantidad) || linea.cantidad < 1 || linea.cantidad > 99 || !Number.isSafeInteger(producto.precioCentavos) || producto.precioCentavos < 0) throw new Error("Revisa producto, variante y cantidad entera entre 1 y 99.");
    if (claves.has(clave)) throw new Error("No dupliques el mismo producto y variante.");
    claves.add(clave);
    return { productoId: producto.id, variante: linea.variante, cantidad: linea.cantidad, precioUnitarioCentavos: producto.precioCentavos };
  });
}
export function crearPedido(pedidos, productos, estudiantes, sesion, lineas, id, fecha) {
  if (!permitePedido(sesion?.rol, "crear") || !estudiantes.some((e) => e.id === sesion.estudianteId)) throw new Error("Inicia sesión con un perfil de estudiante válido.");
  if (!id || pedidos.some((p) => p.id === id) || !Number.isFinite(Date.parse(fecha))) throw new Error("No se pudo generar un folio o fecha válidos.");
  const items = prepararLineas(productos, lineas);
  const totalCentavos = items.reduce((total, item) => total + item.precioUnitarioCentavos * item.cantidad, 0);
  return [...pedidos, { id, estudianteId: sesion.estudianteId, fecha, items, totalCentavos, estado: estadosPedido[0] }];
}
export function pedidosDeEstudiante(pedidos, sesion) {
  return permitePedido(sesion?.rol, "consultar_propios") ? pedidos.filter((p) => p.estudianteId === sesion.estudianteId) : [];
}
export function actualizarEstadoPedido(pedidos, sesion, id, estado) {
  if (!permitePedido(sesion?.rol, "actualizar_estado")) throw new Error("El rol no puede modificar pedidos.");
  if (!pedidos.some((p) => p.id === id) || !estadosPedido.includes(estado)) throw new Error("Selecciona un pedido y estado válidos.");
  return pedidos.map((p) => p.id === id ? { ...p, estado } : p);
}
