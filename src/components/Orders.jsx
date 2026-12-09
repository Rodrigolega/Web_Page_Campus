import { useState } from "react";
import { useDemo } from "../data/DemoContext";
import { dinero, estadosPedido, pedidosDeEstudiante } from "../data/shopDemo";
import { permitePedido } from "../data/authDemo";

function OrderCard({ pedido, productos, estudiante, children }) {
  return <article className="demo-message mb-3"><h3>{pedido.id}</h3>{estudiante && <p>Estudiante: {estudiante.nombre}</p>}<p>Fecha: {new Date(pedido.fecha).toLocaleString("es-MX", { timeZone: "America/Chihuahua", dateStyle: "medium", timeStyle: "short" })} · Estado: {pedido.estado}</p><ul>{pedido.items.map((item) => <li key={`${item.productoId}:${item.variante}`}>{productos.find((p) => p.id === item.productoId)?.nombre || "Producto no disponible"} · {item.variante} · {item.cantidad} × {dinero(item.precioUnitarioCentavos)}</li>)}</ul><p><strong>Total: {dinero(pedido.totalCentavos)} MXN</strong></p>{children}</article>;
}
export function StudentOrders({ sesion }) {
  const { pedidos, productos } = useDemo(); const propios = pedidosDeEstudiante(pedidos, sesion);
  return <section className="authenticated-card"><h2>Mis pedidos</h2><p>Pedidos demostrativos, disponibles durante esta sesión.</p>{propios.length ? propios.map((p) => <OrderCard key={p.id} pedido={p} productos={productos} />) : <p>Aún no tienes pedidos demostrativos.</p>}</section>;
}
export function AdminOrders({ sesion }) {
  const { pedidos, productos, estudiantes, cambiarEstadoPedido } = useDemo(); const [mensaje, setMensaje] = useState("");
  if (!permitePedido(sesion?.rol, "consultar_todos")) return <p>Sin acceso a pedidos.</p>;
  return <><h2>Administración de pedidos</h2><p>Estados demostrativos; no representan entregas reales.</p>{pedidos.length ? pedidos.map((p) => <OrderCard key={p.id} pedido={p} productos={productos} estudiante={estudiantes.find((e) => e.id === p.estudianteId)}><label>Estado <select value={p.estado} onChange={(e) => { const error = cambiarEstadoPedido(sesion, p.id, e.target.value); setMensaje(error || `Estado de ${p.id} actualizado en memoria demostrativa.`); }}>{estadosPedido.map((estado) => <option key={estado}>{estado}</option>)}</select></label></OrderCard>) : <p>No hay pedidos demostrativos.</p>}{mensaje && <p role="status">{mensaje}</p>}</>;
}
