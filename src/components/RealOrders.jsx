import { useCallback, useEffect, useState } from "react";
import { dinero } from "../data/shopDemo";
import { academicErrorMessage } from "../services/academicAdminForms";

const estados = ["CREADO", "EN_PREPARACION", "LISTO", "ENTREGADO", "CANCELADO"];
export function RealOrders({ repository, admin = false }) {
  const [orders, setOrders] = useState(null); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const load = useCallback(async () => { setError(""); try { setOrders(await repository.orders()); } catch (e) { setError(academicErrorMessage(e)); } }, [repository]);
  useEffect(() => { load(); }, [load]);
  async function change(id, state) { setBusy(true); setError(""); try { await repository.updateOrder(id, state); await load(); } catch (e) { setError(academicErrorMessage(e)); } finally { setBusy(false); } }
  return <section className="authenticated-card"><h2>{admin ? "Administración de pedidos" : "Mis pedidos"}</h2>{error && <p role="alert">{error}</p>}{!orders && !error && <p role="status">Cargando pedidos…</p>}{!orders && error && <button type="button" onClick={load}>Reintentar</button>}{orders && !orders.length && <p>No hay pedidos.</p>}{orders?.map((order) => <article className="demo-message mb-3" key={order.id}><h3>{order.id}</h3>{admin && <p>Estudiante: {order.alumnoId}</p>}<p>Estado: {order.estado}</p><ul>{order.items.map((item, i) => <li key={`${item.productoId}:${item.variante}:${i}`}>{item.productoNombre} · {item.variante} · {item.cantidad} × {dinero(item.precioUnitarioCentavos)}</li>)}</ul><p><strong>Total: {dinero(order.totalCentavos)} MXN</strong></p>{admin && <label>Estado <select value={order.estado} disabled={busy} onChange={(e) => change(order.id, e.target.value)}>{estados.map((state) => <option key={state} value={state}>{state}</option>)}</select></label>}</article>)}</section>;
}
