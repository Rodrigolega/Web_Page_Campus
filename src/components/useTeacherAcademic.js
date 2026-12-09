import { useEffect, useRef, useState } from "react";

export function useTeacherAcademic(repository) {
  const [catalogState, setCatalog] = useState(null);
  const [selection, setGroupId] = useState(null);
  const [rosterState, setRoster] = useState(null);
  const catalog = catalogState && catalogState.repository === repository ? catalogState.data : null;
  const groupId = selection && selection.repository === repository ? selection.id : '';
  const roster = rosterState && rosterState.repository === repository && rosterState.groupId === groupId ? rosterState.data : null;
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const generation = useRef(0);
  useEffect(() => {
    if (!repository) return undefined;
    let active = true;
    repository.teacherGroups().then((data) => { if (active) setCatalog({ repository, data }); }).catch(() => { if (active) setError("No fue posible consultar los grupos asignados."); });
    return () => { active = false; };
  }, [repository]);
  useEffect(() => {
    const ticket = ++generation.current;
    if (!repository || !groupId) return undefined;
    repository.teacherRoster(groupId).then((data) => { if (ticket === generation.current) setRoster({ repository, groupId, data }); }).catch(() => { if (ticket === generation.current) setError("No fue posible consultar los alumnos del grupo."); });
    return () => { generation.current += 1; };
  }, [repository, groupId, attempt]);
  function select(id) { generation.current += 1; setGroupId({ repository, id }); setAttempt((value) => value + 1); setRoster(null); setError(""); setMessage(""); setBusy(false); }
  async function save(action) {
    const ticket = generation.current, group = groupId;
    setBusy(true); setError(""); setMessage("");
    try { await action(); const data = await repository.teacherRoster(group); if (ticket === generation.current) { setRoster({ repository, groupId: group, data }); setMessage("Cambios guardados."); } }
    catch (failure) { if (ticket === generation.current) setError(failure?.code === "FORBIDDEN" ? "No tienes permiso para esta operación." : "No fue posible guardar los cambios."); }
    finally { if (ticket === generation.current) setBusy(false); }
  }
  return { catalog, groupId, roster, error, message, busy, select, save };
}
