import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Workout = { title: string; focus?: string; minutes?: number; difficulty?: string; reason?: string };
type ApiResponse = { suggestions: Workout[] };

export default function Workouts() {
  const [data, setData] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getJson<ApiResponse>('/api/workouts/suggestions/mona@example.com')
      .then((response) => {
        setData(response.suggestions);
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
        <h2 className="h4">Workout suggestions</h2>
        <p>Recommend workouts from activity patterns.</p>
        {loading && <p role="status">Loading workout suggestions...</p>}
        {error && <div role="alert" className="alert alert-danger">Unable to load workout suggestions: {error}</div>}
        {!loading && !error && data.length === 0 && <p role="status">No workout suggestions available.</p>}
        {!loading && !error && data.length > 0 && (
          <div>
            {data.map((workout, i) => (
              <div key={i} className="mb-2">
                <strong>{workout.title}</strong>
                {workout.reason && <p className="mb-0 small text-muted">{workout.reason}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
