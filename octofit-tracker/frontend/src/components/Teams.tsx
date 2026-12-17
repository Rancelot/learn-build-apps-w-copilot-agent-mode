import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Team = { name: string; members?: string[] | object[] };
type ApiResponse = { teams: Team[] };

export default function Teams() {
  const [data, setData] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getJson<ApiResponse>('/api/teams')
      .then((response) => {
        setData(response.teams);
        setError(null);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Teams</h2>
        <p>Manage teams and members.</p>
        {loading && <p role="status">Loading teams...</p>}
        {error && <div role="alert" className="alert alert-danger">Unable to load teams: {error}</div>}
        {!loading && !error && data.length === 0 && <p role="status">No teams created yet.</p>}
        {!loading && !error && data.length > 0 && (
          <div>
            {data.map((team, i) => (
              <div key={i} className="mb-2">
                <strong>{team.name}</strong>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
