import { createContext, useContext, useEffect, useState } from 'react';
import { academicErrorMessage } from '../services/academicAdminForms.js';
const Context = createContext(null);
export function SportsConnection({ repository, session, children }) {
  return <Context.Provider value={repository ? { repository, session } : null}>{children}</Context.Provider>;
}
export function useSportsConnection() { return useContext(Context); }
export function useSportsTeams(assigned = false) {
  const connection = useSportsConnection();
  const repository = connection?.repository;
  const sessionId = connection?.session?.id;
  const [state, setState] = useState(null);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!repository) return;
    let active = true;
    repository.teams(assigned).then((teams) => { if (active) setState({ repository, sessionId, teams }); }).catch((error) => { if (active) setState({ repository, sessionId, error: academicErrorMessage(error), teams: [] }); });
    return () => { active = false; };
  }, [repository, sessionId, assigned, revision]);
  const current = state?.repository === repository && state?.sessionId === sessionId ? state : null;
  return { connection, teams: current?.teams ?? [], error: current?.error, loading: Boolean(repository && !current), reload: () => setRevision((value) => value + 1) };
}

export function useSportsCompetitions() {
  const connection = useSportsConnection();
  const repository = connection?.repository;
  const [state, setState] = useState(null);
  useEffect(() => {
    if (!repository) return;
    let active = true;
    (async () => {
      try {
        const competitions = await repository.competitions();
        const matches = (await Promise.all(competitions.map((item) => repository.competitionMatches(item.torneoId)))).flat();
        if (active) setState({ repository, competitions, matches });
      } catch (error) { if (active) setState({ repository, competitions: [], matches: [], error: academicErrorMessage(error) }); }
    })();
    return () => { active = false; };
  }, [repository]);
  const current = state?.repository === repository ? state : null;
  return { connection, competitions: current?.competitions ?? [], matches: current?.matches ?? [], error: current?.error, loading: Boolean(repository && !current) };
}
