import { useState } from "react";
import { Navbar } from "./components/Navbar";
import { MainContent } from "./components/MainContent";
import { Footer } from "./components/Footer";
import { Login } from "./components/Login";
import { Register } from "./components/Register";
import { AuthenticatedArea } from "./components/AuthenticatedArea";
import { permisosPorRol } from "./data/authDemo";
import "./App.css";

function App() {
  const [seccionActiva, setSeccionActiva] = useState("inicio");
  const [sesion, setSesion] = useState(null);

  const iniciarSesionDemo = (nuevaSesion) => {
    setSesion(nuevaSesion);
    setSeccionActiva("perfil");
  };
  const cerrarSesion = () => {
    setSesion(null);
    setSeccionActiva("inicio");
  };
  const esVistaAutenticada = sesion && (seccionActiva === "perfil" || permisosPorRol[sesion.rol]?.includes(seccionActiva));

  return (
    <div className="app-shell">
      <Navbar seccionActiva={seccionActiva} onNavigate={setSeccionActiva} sesion={sesion} onLogout={cerrarSesion} />
      <main className="container-fluid campus-layout">
        {seccionActiva === "login" ? <Login onLoginSuccess={iniciarSesionDemo} /> : seccionActiva === "registro" ? <Register onRegisterSuccess={iniciarSesionDemo} /> : esVistaAutenticada ? <AuthenticatedArea sesion={sesion} seccionActiva={seccionActiva} onNavigate={setSeccionActiva} /> : <MainContent seccionActiva={seccionActiva} onNavigate={setSeccionActiva} sesion={sesion} />}
      </main>
      <Footer />
    </div>
  );
}

export default App;
