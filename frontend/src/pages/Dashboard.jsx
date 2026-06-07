import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function Dashboard() {
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getProgress()
      .then(setProgress)
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return <p className="text-red-600 text-center mt-8">{error}</p>;
  }

  if (!progress) {
    return <p className="text-slate-500 text-center mt-8">Loading dashboard...</p>;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">Your practice test progress</p>
        </div>
        <Link
          to="/practice"
          className="mt-4 sm:mt-0 inline-block bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium"
        >
          Start Practice Test
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Tests Attempted" value={progress.totalAttempts} />
        <StatCard label="Average Score" value={`${progress.averageScore}%`} />
        <StatCard label="Best Score" value={`${progress.bestScore}%`} />
        <StatCard label="Tests Passed" value={progress.testsPassed} />
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-4 py-3 border-b border-slate-200">
          <h2 className="font-semibold text-slate-800">Recent Tests</h2>
        </div>

        {progress.recentAttempts.length === 0 ? (
          <p className="p-6 text-slate-500 text-sm">
            No tests completed yet.{' '}
            <Link to="/practice" className="text-blue-600 hover:underline">
              Take your first practice test
            </Link>
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="text-left px-4 py-2">Category</th>
                  <th className="text-left px-4 py-2">Score</th>
                  <th className="text-left px-4 py-2 hidden sm:table-cell">Correct</th>
                  <th className="text-left px-4 py-2 hidden md:table-cell">Time</th>
                  <th className="text-left px-4 py-2">Result</th>
                  <th className="text-left px-4 py-2 hidden sm:table-cell">Date</th>
                  <th className="text-left px-4 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {progress.recentAttempts.map((attempt) => (
                  <tr key={attempt.id} className="border-t border-slate-100">
                    <td className="px-4 py-3">{attempt.category_name || 'Mixed'}</td>
                    <td className="px-4 py-3 font-medium">{attempt.score}%</td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      {attempt.correct_count}/{attempt.total_questions}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      {formatTime(attempt.time_taken_seconds)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-medium ${
                          attempt.passed
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {attempt.passed ? 'Pass' : 'Fail'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 hidden sm:table-cell">
                      {formatDate(attempt.completed_at)}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/review/${attempt.id}`}
                        className="text-blue-600 hover:underline text-xs"
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <p className="text-slate-500 text-xs uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-bold text-slate-800 mt-1">{value}</p>
    </div>
  );
}
