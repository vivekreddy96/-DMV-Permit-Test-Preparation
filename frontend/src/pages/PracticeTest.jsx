import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';

const TEST_DURATION = 15 * 60; // 15 minutes in seconds

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function PracticeTest() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TEST_DURATION);
  const [testStarted, setTestStarted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getCategories()
      .then(setCategories)
      .catch((err) => setError(err.message));
  }, []);

  const submitTest = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);

    const answerList = questions.map((q) => ({
      questionId: q.id,
      selectedOption: answers[q.id] || null,
    }));

    const timeTaken = TEST_DURATION - timeLeft;

    try {
      const result = await api.submitTest({
        categoryId: selectedCategory,
        answers: answerList,
        timeTakenSeconds: timeTaken,
      });
      navigate('/results', { state: { result } });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }, [answers, questions, selectedCategory, timeLeft, navigate, submitting]);

  useEffect(() => {
    if (!testStarted || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [testStarted, timeLeft]);

  useEffect(() => {
    if (timeLeft === 0 && testStarted && !submitting) {
      submitTest();
    }
  }, [timeLeft, testStarted, submitting, submitTest]);

  const startTest = async (categoryId) => {
    setError('');
    try {
      const qs = await api.getQuestions(categoryId);
      setQuestions(qs);
      setSelectedCategory(categoryId);
      setAnswers({});
      setCurrentIndex(0);
      setTimeLeft(TEST_DURATION);
      setTestStarted(true);
    } catch (err) {
      setError(err.message);
    }
  };

  const selectAnswer = (option) => {
    const q = questions[currentIndex];
    setAnswers((prev) => ({ ...prev, [q.id]: option }));
  };

  if (!testStarted) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Practice Test</h1>
        <p className="text-slate-500 text-sm mb-6">
          Choose a category. You will have 15 minutes to complete all questions. Passing score is
          80%.
        </p>

        {error && (
          <div className="bg-red-50 text-red-700 px-3 py-2 rounded mb-4 text-sm">{error}</div>
        )}

        <div className="grid gap-4">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => startTest(cat.id)}
              disabled={cat.question_count === 0}
              className="bg-white rounded-lg shadow p-4 text-left hover:ring-2 hover:ring-blue-400 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <h3 className="font-semibold text-slate-800">{cat.name}</h3>
              <p className="text-slate-500 text-sm mt-1">{cat.description}</p>
              <p className="text-blue-600 text-sm mt-2">{cat.question_count} questions</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const question = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <span className="text-sm text-slate-500">
          Question {currentIndex + 1} of {questions.length}
        </span>
        <span
          className={`text-sm font-mono font-medium ${
            timeLeft < 60 ? 'text-red-600' : 'text-slate-700'
          }`}
        >
          Time: {formatTime(timeLeft)}
        </span>
      </div>

      <div className="w-full bg-slate-200 rounded-full h-2 mb-6">
        <div
          className="bg-blue-600 h-2 rounded-full transition-all"
          style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
        />
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 px-3 py-2 rounded mb-4 text-sm">{error}</div>
      )}

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-lg font-medium text-slate-800 mb-4">{question.question_text}</h2>

        <div className="space-y-2">
          {['A', 'B', 'C', 'D'].map((opt) => {
            const key = `option_${opt.toLowerCase()}`;
            const selected = answers[question.id] === opt;
            return (
              <button
                key={opt}
                onClick={() => selectAnswer(opt)}
                className={`w-full text-left px-4 py-3 rounded border transition-colors ${
                  selected
                    ? 'border-blue-500 bg-blue-50 text-blue-800'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <span className="font-medium mr-2">{opt}.</span>
                {question[key]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          disabled={currentIndex === 0}
          className="px-4 py-2 border border-slate-300 rounded text-sm disabled:opacity-40"
        >
          Previous
        </button>

        <span className="text-sm text-slate-500">{answeredCount}/{questions.length} answered</span>

        {currentIndex < questions.length - 1 ? (
          <button
            onClick={() => setCurrentIndex((i) => i + 1)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm"
          >
            Next
          </button>
        ) : (
          <button
            onClick={submitTest}
            disabled={submitting}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded text-sm disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Test'}
          </button>
        )}
      </div>
    </div>
  );
}
