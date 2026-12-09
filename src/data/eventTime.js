export const ZONA_CAMPUS = "America/Chihuahua";

// Convierte hora civil del campus a UTC mediante la zona IANA, sin depender del reloj del dispositivo.
export function fechaCampusAISO(valor) {
  const coincidencia = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(valor || "");
  if (!coincidencia) return "";
  const [, y, m, d, h, min] = coincidencia.map(Number);
  const civil = Date.UTC(y, m - 1, d, h, min);
  const formato = new Intl.DateTimeFormat("en-CA", { timeZone: ZONA_CAMPUS, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  let instante = civil;
  for (let i = 0; i < 3; i += 1) {
    const partes = Object.fromEntries(formato.formatToParts(new Date(instante)).map((p) => [p.type, p.value]));
    instante += civil - Date.UTC(Number(partes.year), Number(partes.month) - 1, Number(partes.day), Number(partes.hour), Number(partes.minute));
  }
  const final = Object.fromEntries(formato.formatToParts(new Date(instante)).map((p) => [p.type, p.value]));
  if (`${final.year}-${final.month}-${final.day}T${final.hour}:${final.minute}` !== valor) return "";
  return new Date(instante).toISOString();
}
export function fechaLocalCampus(iso) {
  if (!iso || Number.isNaN(Date.parse(iso))) return "";
  const partes = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: ZONA_CAMPUS, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(iso)).map((p) => [p.type, p.value]));
  return `${partes.year}-${partes.month}-${partes.day}T${partes.hour}:${partes.minute}`;
}
export function rangoEvento(evento) {
  const inicio = evento.inicioAt || fechaCampusAISO(`${evento.fecha}T${/^\d{2}:\d{2}/.test(evento.hora || "") ? evento.hora.slice(0, 5) : "00:00"}`);
  const fin = evento.finAt || fechaCampusAISO(`${evento.fecha}T23:59`);
  return { inicio: Date.parse(inicio), fin: Date.parse(fin) };
}
export function estadoTemporal(evento, ahora = Date.now()) {
  const { inicio, fin } = rangoEvento(evento);
  if (!Number.isFinite(inicio) || !Number.isFinite(fin)) return "sin fecha";
  if (ahora >= fin) return "finalizado";
  return ahora >= inicio ? "en curso" : "próximo";
}
export function eventoPublicoVigente(evento, ahora = Date.now()) {
  return evento.estado === "Publicado" && ["próximo", "en curso"].includes(estadoTemporal(evento, ahora));
}
export function eventosVigentes(eventos, ahora = Date.now()) {
  return eventos.filter((evento) => eventoPublicoVigente(evento, ahora)).slice().sort((a, b) => rangoEvento(a).inicio - rangoEvento(b).inicio);
}
export function partidoTemporal(partido, ahora = Date.now()) {
  if (partido.estado === "cancelado") return "cancelado";
  if (partido.estado === "finalizado") return "finalizado";
  const inicio = Date.parse(partido.fechaHora); const fin = Date.parse(partido.finAt || "");
  if (!Number.isFinite(inicio)) return "sin fecha";
  if (Number.isFinite(fin) && ahora >= fin) return "pendiente de resultado";
  return ahora >= inicio ? "en curso" : "próximo";
}
