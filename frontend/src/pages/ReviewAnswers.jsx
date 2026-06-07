import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';

export default function ReviewAnswers() {
  const { attemptId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    api
      .getReview(attemptId)
      .then(setData)
      .catch((err) => setError(err.message));
  }, [attemptId]);

  if (error) {
    return <p className="text-red-600 text-center mt-8">{error}</p>;
  }

  if (!data) {
    return <p className="text-slate-500 text-center mt-8">Loading review...</p>;
  }

  const { attempt, wrongAnswers, allAnswers } = data;
  const displayAnswers = showAll ? allAnswers : wrongAnswers;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Link to="/dashboard" className="text-blue-600 hover:underline text-sm">
        &larr; Back to Dashboard
      </Link>

      <div className="bg-white rounded-lg shadow p-6 mt-4 mb-6">
        <h1 className="text-xl font-bold text-slate-800">Test Review</h1>
        <p className="text-slate-500 text-sm mt-1">
          {attempt.categoryName} — {attempt.score}% ({attempt.correctCount}/
          {attempt.totalQuestions} correct)
        </p>
        <span
          className={`inline-block mt-2 px-2 py-0.5 rounded text-xs font-medium ${
            attempt.passed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}
        >
          {attempt.passed ? 'Pass' : 'Fail'}
        </span>
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-slate-800">
          {showAll ? 'All Answers' : `Wrong Answers (${wrongAnswers.length})`}
        </h2>
        <button
          onClick={() => setShowAll(!showAll)}
          className="text-sm text-blue-600 hover:underline"
        >
          {showAll ? 'Show wrong only' : 'Show all answers'}
        </button>
      </div>

      {displayAnswers.length === 0 ? (
        <p className="text-slate-500 text-sm">No wrong answers — perfect score!</p>
      ) : (
        <div className="space-y-4">
          {displayAnswers.map((ans, idx) => (
            <div
              key={idx}
              className={`bg-white rounded-lg shadow p-4 text-sm border-l-4 ${
                ans.is_correct ? 'border-green-500' : 'border-red-500'
              }`}
            >
              <p className="font-medium text-slate-800 mb-2">{ans.question_text}</p>
              {!ans.is_correct && (
                <p className="text-red-600">
                  Your answer: {ans.selected_option || '—'} —{' '}
                  {ans[`option_${(ans.selected_option || 'a').toLowerCase()}`] || 'Not answered'}
                </p>
              )}
              <p className={ans.is_correct ? 'text-green-600' : 'text-green-600 mt-1'}>
                Correct: {ans.correct_option} —{' '}
                {ans[`option_${ans.correct_option.toLowerCase()}`]}
              </p>
              {ans.explanation && (
                <p className="text-slate-500 mt-2 italic">{ans.explanation}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
