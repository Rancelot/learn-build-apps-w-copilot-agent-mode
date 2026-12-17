import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };
type ApiResponse = { leaderboard: LeaderboardEntry[] };

export default function Leaderboard() {
  const [data, setData] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getJson<ApiResponse>('/api/leaderboard')
      .then((response) => {
        setData(response.leaderboard);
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
        <h2 className="h4">Leaderboard</h2>
        <p>Compare team point totals.</p>
        {loading && <p role="status">Loading leaderboard...</p>}
        {error && <div role="alert" className="alert alert-danger">Unable to load leaderboard: {error}</div>}
        {!loading && !error && data.length === 0 && <p role="status">No leaderboard rankings available.</p>}
        {!loading && !error && data.length > 0 && (
          <div>
            {data.map((entry) => (
              <div key={entry.rank} className="mb-2">
                #{entry.rank} <strong>{entry.teamName}</strong>: {entry.totalPoints} points
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
