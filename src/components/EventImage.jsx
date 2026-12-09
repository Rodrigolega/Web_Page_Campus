import { useState } from "react";

const imagenesPorCategoria = {
  deportes: "/images/events/deportivo.jpg",
  deportivo: "/images/events/deportivo.jpg",
  cultura: "/images/events/cultural.jpg",
  cultural: "/images/events/cultural.jpg",
  academico: "/images/events/academico.jpg",
  voluntariado: "/images/events/voluntariado.jpg",
  comunidad: "/images/events/voluntariado.jpg",
};

export function EventImage({ categoria }) {
  const [fallida, setFallida] = useState("");
  const clave = (categoria || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const imagen = imagenesPorCategoria[clave];
  return imagen && fallida !== imagen ? <img className="event-image" src={imagen} alt="" loading="lazy" onError={() => setFallida(imagen)} /> : <div className="event-image event-image-placeholder" aria-hidden="true"><span>Campus Hub</span></div>;
}
