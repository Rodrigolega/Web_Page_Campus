import { useEffect, useState } from "react";
import { Navbar } from "./components/Navbar";
import { MainContent } from "./components/MainContent";
import { RealNewsPage } from "./components/PublicPages";
import { RealShop } from './components/RealShop';
import { Footer } from "./components/Footer";
import { RealMap } from './components/RealMap';
import { Login } from "./components/Login";
import { Register } from "./components/Register";
import { AuthenticatedArea } from "./components/AuthenticatedArea";
import { permisosPorRol } from "./data/authDemo";
import { integrationFromEnvironment } from "./services/integration";
import { SportsConnection } from './components/SportsConnection';
import "./App.css";

function App() {
  const [seccionActiva, setSeccionActiva] = useState("inicio");
  const [sesion, setSesion] = useState(null);
  const [integration] = useState(() => {
    try { return { value: integrationFromEnvironment(), error: null }; }
    catch (error) { return { value: null, error: error.message }; }
  });
  const real = integration.value?.mode === "real";
  const realSession = integration.value?.session;
  const [notice, setNotice] = useState("");
  const [sessionReady, setSessionReady] = useState(!realSession);

  useEffect(() => {
    if (!realSession) return undefined;
    const sync = () => {
      const current = realSession.getSession();
      setSesion(current ? { ...current.usuario, permisos: current.permisos } : null);
      if (!current) setNotice("La sesiÃ³n ha terminado. Inicia sesiÃ³n nuevamente.");
    };
    const unsubscribe = realSession.subscribe(sync);
    sync();
    setSessionReady(true);
    const timer = setInterval(() => realSession.getSession(), 1000);
    return () => { unsubscribe(); clearInterval(timer); };
  }, [realSession]);

  const iniciarSesionDemo = (nuevaSesion) => {
    setSesion(nuevaSesion);
    setSeccionActiva("perfil");
  };
  const iniciarSesionReal = () => { setNotice(""); setSeccionActiva("perfil"); };
  const cerrarSesion = async () => {
    if (realSession) {
      try { await realSession.logout(); setNotice("SesiÃ³n cerrada."); }
      catch { setNotice("La sesiÃ³n local se cerrÃ³, pero no se pudo confirmar el cierre en el servidor."); }
    }
    setSesion(null);
    setSeccionActiva("inicio");
  };
  const esVistaAutenticada = sesion && (seccionActiva === "perfil" || permisosPorRol[sesion.rol]?.includes(seccionActiva));
  if (real && !sessionReady) return <div className="app-shell"><main className="container-fluid campus-layout"><p role="status">Recuperando sesiÃ³nâ€¦</p></main></div>;
  if (real && seccionActiva === 'noticias') return <div className="app-shell"><Navbar seccionActiva={seccionActiva} onNavigate={setSeccionActiva} sesion={sesion} onLogout={cerrarSesion} /><main className="container-fluid campus-layout"><RealNewsPage repository={integration.value.news} /></main><Footer /></div>;
  if (real && seccionActiva === 'tienda') return <div className="app-shell"><Navbar seccionActiva={seccionActiva} onNavigate={setSeccionActiva} sesion={sesion} onLogout={cerrarSesion} /><main className="container-fluid campus-layout"><RealShop repository={integration.value.shop} role={sesion?.rol} onNavigate={setSeccionActiva} /></main><Footer /></div>;
  if (real && seccionActiva === 'eventos') return <div className="app-shell"><Navbar seccionActiva={seccionActiva} onNavigate={setSeccionActiva} sesion={sesion} onLogout={cerrarSesion} /><main className="container-fluid campus-layout"><MainContent seccionActiva="eventos" onNavigate={setSeccionActiva} sesion={sesion} realActivities={integration.value.activities} /></main><Footer /></div>;
  if (real && seccionActiva === 'espacios') return <div className="app-shell"><Navbar seccionActiva={seccionActiva} onNavigate={setSeccionActiva} sesion={sesion} onLogout={cerrarSesion} /><main className="container-fluid campus-layout"><RealMap repository={integration.value.map} /></main><Footer /></div>;

  if (real && seccionActiva === "registro") return <div className="app-shell"><Navbar seccionActiva={seccionActiva} onNavigate={setSeccionActiva} sesion={sesion} onLogout={cerrarSesion} /><main className="container-fluid campus-layout"><Register onRegisterSuccess={() => setSeccionActiva("login")} realSession={realSession} /></main><Footer /></div>;
  return (
    <div className="app-shell">
      <Navbar seccionActiva={seccionActiva} onNavigate={setSeccionActiva} sesion={sesion} onLogout={cerrarSesion} />
      <main className="container-fluid campus-layout"><SportsConnection repository={real ? integration.value.sports : null} session={sesion} key={real ? sesion?.id || 'anonymous' : 'demo'}>
        {notice && <p role="status">{notice}</p>}
        {integration.error ? <p role="alert">No se pudo configurar la conexiÃ³n: {integration.error}</p> : seccionActiva === "login" ? <Login onLoginSuccess={real ? iniciarSesionReal : iniciarSesionDemo} realSession={realSession} /> : seccionActiva === "registro" ? <Register onRegisterSuccess={real ? () => setSeccionActiva("login") : iniciarSesionDemo} realSession={realSession} /> : esVistaAutenticada ? <AuthenticatedArea sesion={sesion} seccionActiva={seccionActiva} onNavigate={setSeccionActiva} realProfile={real ? integration.value.profile : null} realAcademic={real ? integration.value.academic : null} realNews={real ? integration.value.news : null} realSports={real ? integration.value.sports : null} realShop={real ? integration.value.shop : null} realAdmin={real ? integration.value.admin : null} realActivities={real ? integration.value.activities : null} realMap={real ? integration.value.map : null} /> : <MainContent seccionActiva={seccionActiva} onNavigate={setSeccionActiva} sesion={real ? null : sesion} realNews={real ? integration.value.news : null} realSports={real ? integration.value.sports : null} realActivities={real ? integration.value.activities : null} realMap={real ? integration.value.map : null} />}
      </SportsConnection></main>
      <Footer />
    </div>
  );
}

export default App;
