export function academicErrorMessage(error) {
  const semantic = error.details?.find((item) => ['BAD_USER_INPUT', 'CONFLICT', 'NOT_FOUND', 'FORBIDDEN', 'SERVICE_UNAVAILABLE'].includes(item.extensions?.code));
  return semantic?.message || error.message || 'No fue posible completar la operación.';
}

export function catalogInput(section, form, editing) {
  const input = { nombre: form.nombre.trim() };
  if (!input.nombre) throw new Error('Escribe un nombre.');
  if (section === 'materias') {
    if (form.creditos === '' || !Number.isFinite(Number(form.creditos)) || Number(form.creditos) < 0) throw new Error('Los créditos deben ser un número mayor o igual a cero.');
    input.creditos = Number(form.creditos);
  }
  if (section === 'periodos') {
    if (!form.fechaInicio || !form.fechaFin || !Number.isFinite(Date.parse(form.fechaInicio)) || !Number.isFinite(Date.parse(form.fechaFin)) || form.fechaFin < form.fechaInicio) throw new Error('Introduce fechas válidas, con el final posterior o igual al inicio.');
    Object.assign(input, { fechaInicio: form.fechaInicio, fechaFin: form.fechaFin });
  }
  if (section === 'planes') {
    if (!form.carreraIds.length) throw new Error('Selecciona al menos una carrera.');
    input.carreraIds = form.carreraIds;
    if (!editing) {
      if (!form.periodoId) throw new Error('Selecciona un periodo.');
      input.periodoId = form.periodoId;
    }
  }
  return input;
}

export async function saveAndReloadCatalogs(repository, action) {
  const saved = await action();
  try { return { saved, data: await repository.adminCatalogs() }; }
  catch (error) {
    const failure = new Error(`Se guardó, pero no fue posible actualizar la lista. ${academicErrorMessage(error)}`, { cause: error });
    failure.saved = saved;
    throw failure;
  }
}
