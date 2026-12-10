import { IntegrationError } from "./errors.js";
import { createGraphQLTransport } from "./transport.js";
import { createAuthRepository } from "./authRepository.js";
import { createRealSession } from "./session.js";
import { createProfileRepository } from "./profileRepository.js";
import { createAcademicRepository } from "./academicRepository.js";
import { createSportsRepository } from './sportsRepository.js';
import { createNewsRepository } from './newsRepository.js';
import { createShopRepository } from './shopRepository.js';
import { createAdminRepository } from './adminRepository.js';
import { createActivitiesRepository } from './activitiesRepository.js';
import { createMapRepository } from './mapRepository.js';

export function integrationMode(value = "demo") {
  if (value !== "demo" && value !== "real") throw new IntegrationError("CONFIGURATION", "El modo debe ser demo o real.");
  return value;
}

export function createIntegration({ mode = "demo", url, fetchImpl, now } = {}) {
  const selected = integrationMode(mode);
  if (selected === "demo") return { mode: selected, session: null, execute: null };
  if (!url) throw new IntegrationError("CONFIGURATION", "VITE_API_URL es necesaria en modo real.");
  let session;
  const execute = createGraphQLTransport({ url, fetchImpl, getToken: () => session?.getToken(), onUnauthenticated: (token) => session?.invalidate(token) });
  session = createRealSession(createAuthRepository(execute), { now });
  const news = createNewsRepository(execute, session);
  const academic = createAcademicRepository(execute, session);
  academic.news = news;
  return { mode: selected, session, execute, profile: createProfileRepository(execute, session), academic, sports: createSportsRepository(execute, session), news, activities: createActivitiesRepository(execute, session), map: createMapRepository(execute, session), shop: createShopRepository(execute, session), admin: createAdminRepository(execute, session) };
}

export function integrationFromEnvironment(env = import.meta.env ?? {}) {
  const mode = env.VITE_DATA_MODE || (env.PROD ? "real" : "demo");
  return createIntegration({ mode, url: env.VITE_API_URL });
}
