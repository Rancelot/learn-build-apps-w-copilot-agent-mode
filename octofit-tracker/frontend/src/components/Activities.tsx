import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Activity = { type: string; minutes: number; points: number };
type ApiResponse = { activities: Activity[] };

export default function Activities() {
  const [data, setData] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getJson<ApiResponse>('/api/activities')
      .then((response) => {
        setData(response.activities);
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
        <h2 className="h4">Activities</h2>
        <p>Track student activity minutes and points.</p>
        {loading && <p role="status">Loading activities...</p>}
        {error && <div role="alert" className="alert alert-danger">Unable to load activities: {error}</div>}
        {!loading && !error && data.length === 0 && <p role="status">No activities recorded yet.</p>}
        {!loading && !error && data.length > 0 && (
          <div>
            {data.map((activity, i) => (
              <div key={i} className="mb-2">
                <strong>{activity.type}</strong>: {activity.minutes} min ({activity.points} points)
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
