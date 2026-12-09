import { useState } from "react";
import { useDemo } from "../data/DemoContext";
import { sesionDeUsuario } from "../data/usersDemo";

// Componente conservado para una futura activación de acceso de demostración.
export function Login({ onLoginSuccess }) {
  const { usuarios } = useDemo();
  const [usuarioId, setUsuarioId] = useState(usuarios.find((u) => u.estado === "Activo")?.id || "");

  const handleSubmit = (event) => {
    event.preventDefault();
    const sesion = sesionDeUsuario(usuarios.find((u) => u.id === usuarioId));
    if (sesion) onLoginSuccess(sesion);
  };

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <div className="login-mark">CH</div>
        <p className="eyebrow">BIENVENIDO A</p>
        <h1>Campus Hub</h1>
        <p className="login-description">Selecciona una identidad de prueba. Su rol es el asignado en administración.</p>
        <label htmlFor="usuario-demo">Usuario de demostración</label>
        <select id="usuario-demo" value={usuarioId} onChange={(event) => setUsuarioId(event.target.value)} required>
          {usuarios.filter((u) => u.estado === "Activo").map((u) => <option key={u.id} value={u.id}>{u.nombre} · {u.rol} · {u.correo}</option>)}
        </select>
        <button className="primary-button login-button" type="submit" disabled={!usuarioId}>Ingresar</button>
        <small className="demo-note">Acceso de demostración sin autenticación real.</small>
      </form>
    </div>
  );
}
