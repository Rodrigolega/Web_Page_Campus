import { useReducer, useState } from "react";
import { useDemo } from "../data/DemoContext";
import { dinero, navegarTienda, prepararLineas } from "../data/shopDemo";
import { CategoryFilters, SectionHeader } from "./PublicComponents";

export function ProductImage({ producto }) {
  const [fallo, setFallo] = useState(false);
  return producto.imagen && !fallo ? <img className="shop-image" src={producto.imagen} alt={producto.nombre} onError={() => setFallo(true)} /> : <div className="shop-image shop-placeholder" role="img" aria-label={`Imagen no disponible: ${producto.nombre}`}><span>CH</span><small>Imagen por incorporar</small></div>;
}

export function ShopPage({ sesion, onNavigate }) {
  const { productos, confirmarPedido } = useDemo();
  const [vista, dispatch] = useReducer((actual, accion) => navegarTienda(actual, accion, productos), { pantalla: "catalogo", productoId: null });
  const [categoria, setCategoria] = useState("Todas"); const [variante, setVariante] = useState(""); const [cantidad, setCantidad] = useState(1);
  const [lineas, setLineas] = useState([]); const [mensaje, setMensaje] = useState("");
  const producto = productos.find((p) => p.id === vista.productoId);
  const categorias = ["Todas", ...new Set(productos.map((p) => p.categoria))];
  const visibles = productos.filter((p) => categoria === "Todas" || p.categoria === categoria);
  function abrir(item) { dispatch({ tipo: "detalle", productoId: item.id }); setVariante(item.variantes[0] || ""); setCantidad(1); setMensaje(""); }
  function agregar(e) {
    e.preventDefault();
    const numero = Number(cantidad); const previo = lineas.find((l) => l.productoId === producto.id && l.variante === variante);
    const siguiente = previo ? lineas.map((l) => l === previo ? { ...l, cantidad: l.cantidad + numero } : l) : [...lineas, { productoId: producto.id, variante, cantidad: numero }];
    try { prepararLineas(productos, siguiente); setLineas(siguiente); setMensaje("Producto agregado al resumen demostrativo."); } catch (error) { setMensaje(error.message); }
  }
  function confirmar() { const resultado = confirmarPedido(sesion, lineas); if (resultado.error) { setMensaje(resultado.error); return; } setLineas([]); dispatch({ tipo: "catalogo" }); setMensaje(`Pedido ${resultado.pedido.id} creado en memoria demostrativa. Consulta Mis pedidos.`); }
  return <section className="content-panel"><SectionHeader titulo="Tienda" descripcion="Catálogo y pedidos demostrativos. Sin pagos ni inventario real." />
    <div className="shop-nav"><button type="button" className="secondary-button" onClick={() => { dispatch({ tipo: "catalogo" }); setMensaje(""); }}>Volver al catálogo</button><button type="button" className="secondary-button" onClick={() => { dispatch({ tipo: "resumen" }); setMensaje(""); }}>Resumen del pedido ({lineas.reduce((n, l) => n + l.cantidad, 0)})</button></div>
    {mensaje && <p className="demo-feedback" role="status">{mensaje}</p>}
    {vista.pantalla === "catalogo" && <><CategoryFilters categorias={categorias} valor={categoria} onChange={setCategoria} /><div className="row g-3">{visibles.map((p) => <div className="col-12 col-md-6 col-xl-4" key={p.id}><article className="public-card h-100"><ProductImage producto={p} /><p className="category-pill">{p.categoria}</p><h2>{p.nombre}</h2><p className="product-price">{dinero(p.precioCentavos)} MXN</p><button type="button" className="text-button" onClick={() => abrir(p)}>Ver detalle</button></article></div>)}</div></>}
    {vista.pantalla === "detalle" && producto && <article className="shop-detail"><ProductImage key={producto.id} producto={producto} /><div><p className="category-pill">{producto.categoria}</p><h2>{producto.nombre}</h2><p>{producto.descripcion}</p><p className="product-price">{dinero(producto.precioCentavos)} MXN</p><p>Variantes disponibles: {producto.variantes.join(", ")}</p>{sesion?.rol === "estudiante" ? <form className="demo-form" onSubmit={agregar}><label>Variante <select value={variante} onChange={(e) => setVariante(e.target.value)} required>{producto.variantes.map((v) => <option key={v}>{v}</option>)}</select></label><label>Cantidad <input type="number" min="1" max="99" step="1" required value={cantidad} onChange={(e) => setCantidad(e.target.value)} /></label><button className="nav-register-button">Agregar al pedido</button></form> : <><p>Inicia sesión como estudiante para preparar un pedido demostrativo.</p>{!sesion && <button className="secondary-button" type="button" onClick={() => onNavigate("login")}>Iniciar sesión</button>}</>}</div></article>}
    {vista.pantalla === "resumen" && <section><h2>Resumen del pedido demostrativo</h2>{lineas.length ? <>{lineas.map((linea) => { const p = productos.find((item) => item.id === linea.productoId); return <div className="demo-form" key={`${linea.productoId}:${linea.variante}`}><strong>{p.nombre} · {linea.variante}</strong><span>{linea.cantidad} × {dinero(p.precioCentavos)} = {dinero(p.precioCentavos * linea.cantidad)}</span><button type="button" className="secondary-button" onClick={() => setLineas((prev) => prev.filter((item) => item !== linea))}>Quitar</button></div>; })}<p className="product-price">Total: {dinero(lineas.reduce((total, linea) => total + productos.find((p) => p.id === linea.productoId).precioCentavos * linea.cantidad, 0))} MXN</p><button type="button" className="nav-register-button" onClick={confirmar}>Confirmar pedido demostrativo</button><p>No se realiza ningún pago ni reserva real.</p></> : <p>No has agregado productos.</p>}</section>}
  </section>;
}
