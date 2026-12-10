import { useEffect, useState } from "react";

export function RealProfile({ user, profileRepository }) {
  const [result, setResult] = useState({ status: user.rol === "estudiante" ? "loading" : "identity", profile: null });
  useEffect(() => {
    if (user.rol !== "estudiante") return undefined;
    let active = true;
    profileRepository.ownProfile().then((profile) => { if (active) setResult({ status: profile ? "ready" : "missing", profile }); }).catch(() => { if (active) setResult({ status: "error", profile: null }); });
    return () => { active = false; };
  }, [user.id, user.rol, profileRepository]);
  return <section className="authenticated-card"><h2>{[user.nombre, user.apellido].filter(Boolean).join(" ")}</h2><p>{user.email}</p><div className="info-grid"><p><strong>Matrícula</strong>{user.matricula}</p>{result.status === "ready" && <><p><strong>Carrera</strong>{result.profile.carrera ?? "Carrera no disponible"}</p><p><strong>Semestre</strong>{result.profile.semestre}</p><p><strong>Calificación general</strong>{result.profile.calificacionGeneral ?? "Sin registrar"}</p></>}</div>{result.status === "loading" && <p role="status">Cargando perfil académico…</p>}{result.status === "missing" && <p>No tienes un perfil académico registrado.</p>}{result.status === "error" && <p role="alert">No fue posible consultar tu perfil académico. Inténtalo de nuevo más tarde.</p>}</section>;
}
