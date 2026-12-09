import { useState } from "react";
import { useDemo } from "../data/DemoContext";
import { sesionDeUsuario } from "../data/usersDemo";

export function Register({ onRegisterSuccess }) {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const { usuarios } = useDemo();
  const estudiantesDisponibles = usuarios.filter((u) => u.rol === "estudiante" && u.estado === "Activo");
  const [estudianteId, setEstudianteId] = useState(estudiantesDisponibles[0]?.id || "");
  const manejarRegistro = (event) => {
    event.preventDefault();
    const sesion = sesionDeUsuario(estudiantesDisponibles.find((u) => u.id === estudianteId));
    if (sesion) onRegisterSuccess(sesion);
  };
  return <div className="login-page"><form className="login-card" onSubmit={manejarRegistro}><div className="login-mark">CH</div><p className="eyebrow">REGISTRO DEMOSTRATIVO</p><h1>Crear una cuenta</h1><p className="login-description">Este formulario no crea cuentas ni envía información a un servidor.</p><label htmlFor="nombre">Nombre</label><input id="nombre" value={nombre} onChange={(event) => setNombre(event.target.value)} required /><label htmlFor="correo">Correo institucional</label><input id="correo" type="email" value={correo} onChange={(event) => setCorreo(event.target.value)} required /><label htmlFor="registro-password">Contraseña</label><input id="registro-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /><label htmlFor="registro-estudiante">Perfil de demostración que deseas explorar</label><select id="registro-estudiante" value={estudianteId} onChange={(event) => setEstudianteId(event.target.value)}>{estudiantesDisponibles.map((estudiante) => <option key={estudiante.id} value={estudiante.id}>{estudiante.nombre}</option>)}</select><button className="primary-button login-button" type="submit" disabled={!estudiantesDisponibles.length}>Continuar como estudiante</button><small className="demo-note">Se abrirá el perfil elegido; los datos escritos no crean una cuenta.</small></form></div>;
}
