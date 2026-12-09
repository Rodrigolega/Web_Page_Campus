import { useState } from "react";
import { useDemo } from "../data/DemoContext";
import { sesionDeUsuario } from "../data/usersDemo";

// Componente conservado para una futura activación de acceso de demostración.
export function Login({ onLoginSuccess, realSession }) {
  const { usuarios } = useDemo();
  const [usuarioId, setUsuarioId] = useState(usuarios.find((u) => u.estado === "Activo")?.id || "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (realSession) {
      setLoading(true); setError("");
      try { await realSession.login(email, password); setPassword(""); onLoginSuccess(); }
      catch (failure) { setError(failure.status === 401 || failure.code === "UNAUTHENTICATED" || failure.code === "BAD_USER_INPUT" ? "No fue posible iniciar sesión. Revisa tus credenciales." : "No fue posible iniciar sesión. Inténtalo de nuevo."); }
      finally { setLoading(false); }
      return;
    }
    const sesion = sesionDeUsuario(usuarios.find((u) => u.id === usuarioId));
    if (sesion) onLoginSuccess(sesion);
  };

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <div className="login-mark">CH</div>
        <p className="eyebrow">BIENVENIDO A</p>
        <h1>Campus Hub</h1>
        {realSession ? <><p className="login-description">Inicia sesión con tu cuenta institucional.</p><label htmlFor="login-email">Correo institucional</label><input id="login-email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /><label htmlFor="login-password">Contraseña</label><input id="login-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />{error && <p role="alert">{error}</p>}<button className="primary-button login-button" type="submit" disabled={loading}>{loading ? "Ingresando…" : "Ingresar"}</button></> : <><p className="login-description">Selecciona una identidad de prueba. Su rol es el asignado en administración.</p>
        <label htmlFor="usuario-demo">Usuario de demostración</label>
        <select id="usuario-demo" value={usuarioId} onChange={(event) => setUsuarioId(event.target.value)} required>
          {usuarios.filter((u) => u.estado === "Activo").map((u) => <option key={u.id} value={u.id}>{u.nombre} · {u.rol} · {u.correo}</option>)}
        </select>
        <button className="primary-button login-button" type="submit" disabled={!usuarioId}>Ingresar</button>
        <small className="demo-note">Acceso de demostración sin autenticación real.</small>
        </>}
      </form>
    </div>
  );
}
