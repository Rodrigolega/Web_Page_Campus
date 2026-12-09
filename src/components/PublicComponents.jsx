export function SectionHeader({ titulo, descripcion, etiqueta = "CAMPUS HUB" }) {
  return <header className="page-heading"><p className="eyebrow">{etiqueta}</p><h1>{titulo}</h1><p>{descripcion}</p></header>;
}

export function CategoryFilters({ categorias, valor, onChange }) {
  return <div className="filter-row" aria-label="Filtros de contenido">{categorias.map((categoria) => <button key={categoria} type="button" aria-pressed={valor === categoria} className={valor === categoria ? "filter-button active" : "filter-button"} onClick={() => onChange(categoria)}>{categoria}</button>)}</div>;
}

export function DetailPanel({ item, titulo, children, onClose }) {
  if (!item) return null;
  return <aside className="detail-panel" aria-live="polite"><div className="detail-panel-heading"><div><p className="eyebrow">DETALLE DEMOSTRATIVO</p><h2>{titulo}</h2></div><button type="button" className="close-button" onClick={onClose} aria-label="Cerrar detalle">×</button></div>{children}</aside>;
}

export function EmptyState({ children }) {
  return <p className="empty-state">{children}</p>;
}

export function ClearFiltersButton({ onClear }) {
  return <button type="button" className="clear-filters-button" onClick={onClear}>Limpiar filtros</button>;
}
