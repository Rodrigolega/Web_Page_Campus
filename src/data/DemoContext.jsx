import { createContext, useContext, useEffect, useRef, useState } from "react";
import { eventosDemo, equiposDemo, productosDemo, noticiasDemo } from "./publicContent";
import { operarEditorial } from "./editorialDemo";
import { crearPedido, actualizarEstadoPedido } from "./shopDemo";
import { equiposIniciales } from "./roleOperationsDemo";
import { estudiantesDemo, materiasDemoCompartidas, gruposAcademicosDemo, calificacionesIniciales } from "./academicDemo";
import { partidosIniciales, resultadosIniciales, agregarFavorito, quitarFavorito } from "./sportsDemo";
import { permiteDeporte } from "./authDemo";
import { actualizarEquiposAsignados, operarDeporte } from "./sportsAdmin";
import { usuariosDemo } from "./usersDemo";

const Context = createContext(null);
export function DemoProvider({ children }) {
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => { const timer = setInterval(() => setAhora(Date.now()), 30000); return () => clearInterval(timer); }, []);
  const [eventos, setEventos] = useState(() => [...eventosDemo.map((e, indice) => ({ ...e, fecha: ["2027-01-18", "2027-01-20", "2027-01-22", "2027-01-23", "2027-01-25"][indice], nombre: e.titulo, estado: "Publicado", requisitos: "Comunidad universitaria", horasOfrecidas: indice === 0 ? 3 : indice === 4 ? 4 : 0, condicionesHoras: indice === 0 || indice === 4 ? "Asistencia y validación de becas" : "", asistentes: [] })), ...[1, 2].map((semestre) => ({ id: `historico-beca-${semestre}`, nombre: `Actividad becaria histórica ${semestre}`, categoria: "Voluntariado", fecha: `2026-0${semestre}-15`, lugar: "Campus demostrativo", estado: "Finalizado", descripcion: "Registro histórico demostrativo.", horasOfrecidas: semestre === 1 ? 10 : 9, condicionesHoras: "Asistencia validada", asistentes: [{ id: `historico-ins-${semestre}`, estudianteId: "a1", nombre: "Andrea Martínez", estado: "Confirmada", asistio: true }] }))]);
  const [grupos, setGrupos] = useState(gruposAcademicosDemo);
  const [usuarios, setUsuarios] = useState(usuariosDemo);
  const [noticias, setNoticias] = useState(() => noticiasDemo.map((noticia, indice) => ({ ...noticia, autorId: "admin-demo", autor: "Equipo editorial demo", rolAutor: "admin", fechaCreacion: `2026-12-${String(12 - indice).padStart(2, "0")}T12:00:00Z`, fechaPublicacion: `2026-12-${String(12 - indice).padStart(2, "0")}T12:00:00Z`, estado: "publicada", aprobada: true, destacada: indice < 3, imagen: noticia.imagen || "" })));
  const noticiasActuales = useRef(noticias);
  function accionEditorial(sesion, accion, datos) {
    try { const siguiente = operarEditorial(noticiasActuales.current, sesion, accion, datos, new Date().toISOString()); noticiasActuales.current = siguiente; setNoticias(siguiente); return ""; }
    catch (error) { return error.message; }
  }
  const [pedidos, setPedidos] = useState([]);
  const pedidosActual = useRef([]);
  const folioPedido = useRef(0);
  function confirmarPedido(sesion, lineas) {
    try {
      const id = `CH-DEMO-${String(folioPedido.current + 1).padStart(4, "0")}`;
      const siguiente = crearPedido(pedidosActual.current, productosDemo, estudiantesDemo, sesion, lineas, id, new Date().toISOString());
      folioPedido.current += 1; pedidosActual.current = siguiente; setPedidos(siguiente);
      return { pedido: siguiente[siguiente.length - 1] };
    } catch (error) { return { error: error.message }; }
  }
  function cambiarEstadoPedido(sesion, id, estado) {
    try { const siguiente = actualizarEstadoPedido(pedidosActual.current, sesion, id, estado); pedidosActual.current = siguiente; setPedidos(siguiente); return ""; }
    catch (error) { return error.message; }
  }
  const [calificaciones, setCalificaciones] = useState(calificacionesIniciales);
  const [registroAcademico, setRegistroAcademico] = useState({ sesiones: [], asistencias: [] });
  const [deporte, setDeporte] = useState(() => ({ equipos: equiposDemo.map((e) => ({ ...e, logo: null, estado: "activo", publicado: true, categoria: "Universitaria", rama: "Mixta", temporada: "Demostrativa", entrenadorIds: [["halcones", "auroras"].includes(e.id) ? "entrenador-demo" : "otro-entrenador-demo"], jugadores: (equiposIniciales.find((t) => t.nombre.startsWith(`${e.nombre} ·`))?.jugadores || []).map((j) => ({ ...j, estudianteId: estudiantesDemo.find((s) => s.nombre === j.nombre)?.id || null, estado: "activo" })) })), partidos: partidosIniciales.map((p) => ({ ...p, publicado: true, finAt: new Date(Date.parse(p.fechaHora) + 7200000).toISOString() })), resultados: resultadosIniciales, disciplinas: [...new Set(equiposDemo.map((e) => e.disciplina))], categorias: ["Universitaria"], torneos: [], participaciones: [], reportes: [], asistenciasDeportivas: [] }));
  const deporteActual = useRef(deporte);
  const { equipos, partidos, resultados, disciplinas, categorias, torneos, participaciones, reportes, asistenciasDeportivas } = deporte;
  // Compatibilidad con el panel de entrenador: nunca modifica equipos ajenos.
  const setEquipos = (sesion, cambio) => {
    if (!permiteDeporte(sesion?.rol, "consultar_asignados") || !sesion.entrenadorId) return;
    const actual = deporteActual.current;
    const propuestos = typeof cambio === "function" ? cambio(actual.equipos) : cambio;
    const siguiente = { ...actual, equipos: actualizarEquiposAsignados(actual.equipos, sesion, propuestos) };
    deporteActual.current = siguiente;
    setDeporte(siguiente);
  };
  function accionDeportiva(sesion, tipo, datos) {
    try {
      const siguiente = operarDeporte(deporteActual.current, sesion, tipo, datos, usuarios);
      deporteActual.current = siguiente;
      setDeporte(siguiente);
      return "";
    } catch (error) {
      return error.message;
    }
  }
  const [favoritos, setFavoritos] = useState([]);
  function cambiarFavorito(sesion, equipoId, seguir) {
    if (!permiteDeporte(sesion?.rol, "favoritos") || !estudiantesDemo.some((e) => e.id === sesion.estudianteId) || !equipos.some((e) => e.id === equipoId)) return false;
    setFavoritos((prev) => seguir ? agregarFavorito(prev, sesion.estudianteId, equipoId) : quitarFavorito(prev, sesion.estudianteId, equipoId));
    return true;
  }
  function registrarResultado(sesion, partidoId, local, visitante) {
    if (!partidos.some((p) => p.id === partidoId && p.estado === "finalizado")) return false;
    return !accionDeportiva(sesion, "publicar", { partidoId, local, visitante, fechaRegistro: new Date().toISOString() });
  }
  const [horas, setHoras] = useState([{ id: "h1", estudianteId: "a1", eventoId: "historico-beca-1", semestre: "Semestre 1", horas: 10, responsableId: "becario-demo", estado: "validada" }, { id: "h2", estudianteId: "a1", eventoId: "historico-beca-2", semestre: "Semestre 2", horas: 9, responsableId: "becario-demo", estado: "validada" }]);
  return <Context.Provider value={{ ahora, eventos, setEventos, noticias, accionEditorial, estudiantes: estudiantesDemo, productos: productosDemo, pedidos, confirmarPedido, cambiarEstadoPedido, materias: materiasDemoCompartidas, grupos, setGrupos, usuarios, setUsuarios, calificaciones, setCalificaciones, ...registroAcademico, setRegistroAcademico, equipos, setEquipos, partidos, resultados, disciplinas, categorias, torneos, participaciones, reportes, asistenciasDeportivas, accionDeportiva, favoritos, cambiarFavorito, registrarResultado, horas, setHoras }}>{children}</Context.Provider>;
}
export function useDemo() { return useContext(Context); }
