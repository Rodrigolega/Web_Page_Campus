import { useEffect, useState } from 'react';

const PERMISSIONS = ['DEPORTES', 'ACADEMICO'];
export function RealCoordinatorPermissions({ repository }) {
  const [data, setData] = useState(null); const [selected, setSelected] = useState(''); const [permissions, setPermissions] = useState([]); const [error, setError] = useState(''); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false);
  const load = async () => { try { setError(''); const next = await repository.users(); setData(next); const first = next.coordinadores?.[0]; if (first && !selected) { setSelected(first.id); setPermissions(first.permisos || []); } } catch (e) { setError(e.message); } };
  useEffect(() => { load(); }, [repository]);
  const choose = (id) => { const item = data.coordinadores.find((row) => row.id === id); setSelected(id); setPermissions(item?.permisos || []); setMessage(''); };
  const save = async () => { setBusy(true); setError(''); setMessage(''); try { await repository.changePermissions(selected, permissions); setMessage('Permisos actualizados correctamente.'); await load(); } catch (e) { setError(e.message); } finally { setBusy(false); } };
  return <section><h2>Auditoría y permisos</h2>{error && <p role="alert">{error}</p>}{message && <p role="status">{message}</p>}{!data && !error && <p role="status">Cargando coordinadores…</p>}{data && !data.coordinadores.length && <p>No hay coordinadores registrados.</p>}{data?.coordinadores.length > 0 && <><label>Coordinador <select value={selected} onChange={(e) => choose(e.target.value)}>{data.coordinadores.map((item) => <option key={item.id} value={item.id}>{item.nombre}</option>)}</select></label>{PERMISSIONS.map((permission) => <label key={permission}><input type="checkbox" checked={permissions.includes(permission)} onChange={(e) => setPermissions((current) => e.target.checked ? [...new Set([...current, permission])] : current.filter((item) => item !== permission))} /> {permission}</label>)}<button type="button" disabled={busy} onClick={save}>Guardar permisos</button></>}</section>;
}
