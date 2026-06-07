import { Link, useLocation, Navigate } from 'react-router-dom';

export default function TestResults() {
  const location = useLocation();
  const result = location.state?.result;

  if (!result) {
    return <Navigate to="/practice" replace />;
  }

  const wrongAnswers = result.answers.filter((a) => !a.isCorrect);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow p-6 text-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800 mb-4">Test Results</h1>

        <div
          className={`inline-block px-6 py-3 rounded-lg text-lg font-bold mb-4 ${
            result.passed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}
        >
          {result.passed ? 'PASSED' : 'FAILED'}
        </div>

        <p className="text-4xl font-bold text-slate-800">{result.score}%</p>
        <p className="text-slate-500 text-sm mt-1">
          Passing score: {result.passThreshold}%
        </p>

        <div className="grid grid-cols-3 gap-4 mt-6 text-sm">
          <div className="bg-slate-50 rounded p-3">
            <p className="text-slate-500">Total</p>
            <p className="font-bold text-lg">{result.totalQuestions}</p>
          </div>
          <div className="bg-green-50 rounded p-3">
            <p className="text-green-600">Correct</p>
            <p className="font-bold text-lg text-green-700">{result.correctCount}</p>
          </div>
          <div className="bg-red-50 rounded p-3">
            <p className="text-red-600">Wrong</p>
            <p className="font-bold text-lg text-red-700">{result.wrongCount}</p>
          </div>
        </div>
      </div>

      {wrongAnswers.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="font-semibold text-slate-800 mb-4">
            Incorrect Answers ({wrongAnswers.length})
          </h2>
          <div className="space-y-4">
            {wrongAnswers.map((ans) => (
              <div key={ans.questionId} className="border border-slate-200 rounded p-4 text-sm">
                <p className="font-medium text-slate-800 mb-2">{ans.questionText}</p>
                <p className="text-red-600">
                  Your answer: {ans.selectedOption || 'Not answered'} —{' '}
                  {ans[`option${ans.selectedOption}`] || 'N/A'}
                </p>
                <p className="text-green-600 mt-1">
                  Correct: {ans.correctOption} — {ans[`option${ans.correctOption}`]}
                </p>
                {ans.explanation && (
                  <p className="text-slate-500 mt-2 italic">{ans.explanation}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-3 justify-center">
        <Link
          to="/practice"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm"
        >
          Take Another Test
        </Link>
        <Link
          to="/dashboard"
          className="border border-slate-300 hover:bg-slate-50 px-4 py-2 rounded text-sm"
        >
          Back to Dashboard
        </Link>
        {result.attemptId && (
          <Link
            to={`/review/${result.attemptId}`}
            className="border border-slate-300 hover:bg-slate-50 px-4 py-2 rounded text-sm"
          >
            Full Review
          </Link>
        )}
      </div>
    </div>
  );
}
