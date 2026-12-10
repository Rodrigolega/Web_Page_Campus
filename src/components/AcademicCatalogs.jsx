import { useEffect, useRef, useState } from 'react';
import { academicErrorMessage, catalogInput, saveAndReloadCatalogs } from '../services/academicAdminForms.js';

const sections = { carreras: 'Carreras', materias: 'Materias', periodos: 'Periodos', planes: 'Planes académicos' };
const empty = () => ({ nombre: '', creditos: '', fechaInicio: '', fechaFin: '', periodoId: '', carreraIds: [] });
const block = () => ({ diaSemana: 1, horaInicio: '08:00', horaFin: '09:00', aula: '' });
const emptySubject = () => ({ materiaId: '', profesorId: '', carreraIds: [], bloques: [block()] });

function Careers({ values, selected, onChange, disabled }) {
  return <fieldset disabled={disabled}><legend>Carreras</legend>{values.map((career) => <label key={career.id}><input type="checkbox" checked={selected.includes(career.id)} onChange={(event) => onChange(event.target.checked ? [...selected, career.id] : selected.filter((id) => id !== career.id))} /> {career.nombre}</label>)}{!values.length && <p>No hay carreras registradas.</p>}</fieldset>;
}

export function AcademicCatalogs({ repository, onSaved }) {
  const [section, setSection] = useState('carreras');
  const [loaded, setLoaded] = useState(null);
  const data = loaded?.repository === repository ? loaded.data : null;
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [subject, setSubject] = useState(emptySubject);
  const [subjectId, setSubjectId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [attempt, setAttempt] = useState(0);
  const generation = useRef(null);
  useEffect(() => {
    const ticket = { active: true };
    generation.current = ticket;
    repository.adminCatalogs().then((result) => { if (ticket.active) { setLoaded({ repository, data: result }); setError(''); setBusy(false); } }).catch((err) => { if (ticket.active) setError(academicErrorMessage(err)); });
    return () => { ticket.active = false; };
  }, [repository, attempt]);
  const reset = () => { setEditing(null); setForm(empty()); setSubject(emptySubject()); setSubjectId(null); setError(''); setMessage(''); };
  const field = (name) => ({ value: form[name], onChange: (event) => setForm({ ...form, [name]: event.target.value }) });
  const plan = data?.planesAcademicos.find((item) => item.id === editing);
  async function persist(action) {
    const ticket = generation.current;
    setBusy(true); setError(''); setMessage('');
    try {
      const result = await saveAndReloadCatalogs(repository, action);
      if (!ticket.active) return false;
      setLoaded({ repository, data: result.data }); setMessage('Información guardada.');
      onSaved?.();
      return result.saved;
    } catch (err) {
      if (ticket.active) setError(academicErrorMessage(err));
      return ticket.active ? err.saved || false : false;
    } finally { if (ticket.active) setBusy(false); }
  }
  async function save(event) {
    event.preventDefault();
    let input;
    try { input = catalogInput(section, form, editing); } catch (err) { setError(err.message); return; }
    const saved = await persist(() => repository.saveCatalog(section, input, editing));
    if (saved && !editing) setEditing(Object.values(saved)[0].id);
  }
  function edit(item) {
    reset(); setEditing(item.id);
    setForm({ ...empty(), ...item, fechaInicio: item.fechaInicio?.slice(0, 10) ?? '', fechaFin: item.fechaFin?.slice(0, 10) ?? '', periodoId: item.periodo?.id ?? '', carreraIds: item.carreras?.map((career) => career.id) ?? [] });
  }
  async function saveSubject(event) {
    event.preventDefault();
    if (!subject.carreraIds.length || subject.bloques.some((item) => item.horaFin <= item.horaInicio)) { setError('Selecciona carreras y horarios con inicio anterior al final.'); return; }
    const input = { profesorId: subject.profesorId, carreraIds: subject.carreraIds, bloques: subject.bloques };
    if (!subjectId) input.materiaId = subject.materiaId;
    if (await persist(() => repository.savePlanSubject(editing, input, subjectId))) { setSubject(emptySubject()); setSubjectId(null); }
  }
  const rows = data?.[section === 'planes' ? 'planesAcademicos' : section] ?? [];
  return <section aria-label="Catálogos académicos">
    <nav className="role-navigation" aria-label="Administración académica">{Object.entries(sections).map(([key, label]) => <button key={key} type="button" disabled={busy} className={key === section ? 'filter-button active' : 'filter-button'} onClick={() => { setSection(key); reset(); }}>{label}</button>)}</nav>
    <h2>{sections[section]}</h2>
    {error && <><p role="alert">{error}</p><button type="button" className="secondary-button" disabled={busy} onClick={() => { setError(''); setLoaded(null); setAttempt((value) => value + 1); }}>Recargar datos</button></>}{message && <p role="status">{message}</p>}
    {!data && !error && <p role="status">Cargando catálogos…</p>}
    {data && <>
      <div className="data-table">{rows.map((item) => <button key={item.id} type="button" disabled={busy} onClick={() => edit(item)}><strong>{item.nombre}</strong><span>{section === 'materias' ? `${item.creditos} créditos` : section === 'periodos' ? `${item.fechaInicio.slice(0, 10)} — ${item.fechaFin.slice(0, 10)}` : section === 'planes' ? item.periodo.nombre : 'Editar'}</span></button>)}</div>
      {!rows.length && <p>No hay registros.</p>}
      <form className="demo-form" onSubmit={save}>
        <h3>{editing ? 'Editar' : 'Crear'} {sections[section].toLowerCase()}</h3>
        <fieldset disabled={busy}>
          <label>Nombre<input required minLength={section === 'carreras' ? 3 : section === 'materias' ? 2 : 1} maxLength={section === 'materias' ? 80 : 60} {...field('nombre')} /></label>
          {section === 'materias' && <label>Créditos<input type="number" required min="0" step="any" {...field('creditos')} /></label>}
          {section === 'periodos' && <><label>Fecha de inicio<input type="date" required {...field('fechaInicio')} /></label><label>Fecha de finalización<input type="date" required min={form.fechaInicio} {...field('fechaFin')} /></label></>}
          {section === 'planes' && <><label>Periodo<select required disabled={Boolean(editing)} {...field('periodoId')}><option value="">Selecciona un periodo</option>{data.periodos.map((item) => <option key={item.id} value={item.id}>{item.nombre}</option>)}</select></label><Careers values={data.carreras} selected={form.carreraIds} onChange={(ids) => setForm({ ...form, carreraIds: ids })} /></>}
          <button className="nav-register-button" type="submit">{busy ? 'Guardando…' : 'Guardar'}</button><button type="button" className="secondary-button" onClick={reset}>Nuevo / cancelar edición</button>
        </fieldset>
      </form>
      {section === 'materias' && <p>Las materias se asocian a carreras y profesores desde Planes académicos.</p>}
      {section === 'planes' && plan && <div className="detail-panel">
        <h3>Materias y asignaciones de {plan.nombre}</h3>
        <div className="data-table">{plan.materias.map((item) => <button key={item.id} type="button" disabled={busy} onClick={() => { setSubjectId(item.id); setSubject({ materiaId: item.materia.id, profesorId: item.profesorId, carreraIds: item.carreras.map((career) => career.id), bloques: item.bloques.map(({ diaSemana, horaInicio, horaFin, aula }) => ({ diaSemana, horaInicio, horaFin, aula: aula ?? '' })) }); }}><strong>{item.materia.nombre}</strong><span>{item.profesor} · {item.bloques.map((item) => `${item.diaSemana}: ${item.horaInicio}–${item.horaFin}`).join(', ')}</span></button>)}</div>
        {!plan.materias.length && <p>El plan todavía no tiene materias asignadas.</p>}
        <form className="demo-form" onSubmit={saveSubject}><h3>{subjectId ? 'Editar asignación del plan' : 'Agregar materia al plan'}</h3><fieldset disabled={busy}>
          <label>Materia<select required disabled={Boolean(subjectId)} value={subject.materiaId} onChange={(event) => setSubject({ ...subject, materiaId: event.target.value })}><option value="">Selecciona una materia</option>{data.materias.map((item) => <option key={item.id} value={item.id}>{item.nombre}</option>)}</select></label>
          <label>Profesor<select required value={subject.profesorId} onChange={(event) => setSubject({ ...subject, profesorId: event.target.value })}><option value="">Selecciona un profesor</option>{data.profesores.map((item) => <option key={item.id} value={item.id}>{item.nombre}</option>)}</select></label>
          <Careers values={plan.carreras} selected={subject.carreraIds} onChange={(ids) => setSubject({ ...subject, carreraIds: ids })} />
          {subject.bloques.map((item, index) => <fieldset key={index}><legend>Bloque {index + 1}</legend>{[['diaSemana', 'Día (1 lunes–7 domingo)', 'number'], ['horaInicio', 'Inicio', 'time'], ['horaFin', 'Fin', 'time'], ['aula', 'Aula', 'text']].map(([key, label, type]) => <label key={key}>{label}<input type={type} required={key !== 'aula'} min={type === 'number' ? 1 : undefined} max={type === 'number' ? 7 : undefined} value={item[key]} onChange={(event) => setSubject({ ...subject, bloques: subject.bloques.map((value, i) => i === index ? { ...value, [key]: type === 'number' ? Number(event.target.value) : event.target.value } : value) })} /></label>)}<button type="button" disabled={subject.bloques.length === 1} onClick={() => setSubject({ ...subject, bloques: subject.bloques.filter((_, i) => i !== index) })}>Quitar bloque</button></fieldset>)}
          <button type="button" onClick={() => setSubject({ ...subject, bloques: [...subject.bloques, block()] })}>Agregar horario</button><button type="submit" className="nav-register-button">Guardar asignación del plan</button><button type="button" onClick={() => { setSubject(emptySubject()); setSubjectId(null); }}>Nueva asignación</button>
        </fieldset></form>
      </div>}
    </>}
  </section>;
}
