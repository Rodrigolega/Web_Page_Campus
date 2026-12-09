import { adaptUser } from "./adapters.js";
import { normalizePermissions } from "./permissions.js";
import { IntegrationError, isAuthenticationError } from "./errors.js";

// Decodificar exp solo permite descartar tokens caducados; el servidor verifica la firma y la sesión.
export function tokenExpiry(token) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3 || parts.some((part) => !part || !/^[A-Za-z0-9_-]+$/.test(part))) return null;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
    return Number.isFinite(payload.exp) && payload.exp > 0 ? payload.exp * 1000 : null;
  } catch { return null; }
}

export function createRealSession(repository, { now = Date.now, storage = globalThis.localStorage } = {}) {
  const key = "campus-hub-session";
  const read = () => { try { const value = storage?.getItem(key); return value ? JSON.parse(value) : null; } catch { return null; } };
  const write = (value) => { try { if (value) storage?.setItem(key, JSON.stringify(value)); else storage?.removeItem(key); } catch { /* storage may be unavailable */ } };
  let current = read();
  let generation = 0;
  const listeners = new Set();
  const notify = () => { for (const listener of listeners) listener(); };
  function invalidate(token) {
    if (token && current?.token !== token) return;
    generation += 1;
    const hadSession = current !== null;
    current = null;
    write(null);
    if (hadSession) notify();
  }
  function getSession() {
    if (current && current.expiresAt <= now()) invalidate();
    return current ? { ...current, usuario: { ...current.usuario }, permisos: [...current.permisos] } : null;
  }
  return {
    getSession,
    getToken: () => getSession()?.token ?? null,
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    invalidate,
    async login(email, password) {
      const attempt = generation;
      const payload = await repository.login(email, password);
      const expiresAt = tokenExpiry(payload?.token);
      if (!expiresAt || expiresAt <= now()) throw new IntegrationError("INVALID_TOKEN", "El token recibido no es válido o ha expirado.");
      const usuario = adaptUser(payload?.usuario);
      const permisos = usuario.rol === "coordinador" ? normalizePermissions(await repository.permissions(payload.token)) : [];
      if (attempt !== generation) throw new IntegrationError("SESSION_INVALIDATED", "La sesión cambió durante el inicio de sesión.");
      if (expiresAt <= now()) throw new IntegrationError("INVALID_TOKEN", "El token recibido ha expirado.");
      current = { token: payload.token, usuario, permisos, expiresAt };
      write(current);
      notify();
      return getSession();
    },
    async register(input) { return repository.register(input); },
    async logout() {
      const token = getSession()?.token;
      invalidate();
      if (!token) return false;
      try { return await repository.logout(token); }
      catch (error) { if (isAuthenticationError(error)) return false; throw error; }
    },
  };
}
