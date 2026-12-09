import { useEffect, useState } from 'react';
import { academicErrorMessage } from '../services/academicAdminForms.js';
export function useSportsRoster(repository, teamId) {
  const [state, setState] = useState(null);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!repository || !teamId) return;
    let active = true;
    repository.roster(teamId).then((data) => { if (active) setState({ repository, teamId, data }); }).catch((error) => { if (active) setState({ repository, teamId, error: academicErrorMessage(error) }); });
    return () => { active = false; };
  }, [repository, teamId, revision]);
  const current = state && state.repository === repository && state.teamId === teamId ? state : null;
  return { data: current?.data, error: current?.error, loading: Boolean(repository && teamId && !current), reload: () => setRevision((value) => value + 1) };
}
