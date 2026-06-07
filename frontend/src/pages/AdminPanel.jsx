import { useEffect, useState } from 'react';
import { api } from '../api/client';

const emptyForm = {
  categoryId: '',
  questionText: '',
  optionA: '',
  optionB: '',
  optionC: '',
  optionD: '',
  correctOption: 'A',
  explanation: '',
};

export default function AdminPanel() {
  const [questions, setQuestions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadData = async () => {
    try {
      const [qs, cats] = await Promise.all([
        api.adminGetQuestions(),
        api.adminGetCategories(),
      ]);
      setQuestions(qs);
      setCategories(cats);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleEdit = (q) => {
    setEditingId(q.id);
    setForm({
      categoryId: q.category_id,
      questionText: q.question_text,
      optionA: q.option_a,
      optionB: q.option_b,
      optionC: q.option_c,
      optionD: q.option_d,
      correctOption: q.correct_option,
      explanation: q.explanation || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    const body = {
      categoryId: Number(form.categoryId),
      questionText: form.questionText,
      optionA: form.optionA,
      optionB: form.optionB,
      optionC: form.optionC,
      optionD: form.optionD,
      correctOption: form.correctOption,
      explanation: form.explanation,
    };

    try {
      if (editingId) {
        await api.adminUpdateQuestion(editingId, body);
        setMessage('Question updated');
      } else {
        await api.adminAddQuestion(body);
        setMessage('Question added');
      }
      setForm(emptyForm);
      setEditingId(null);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this question?')) return;
    try {
      await api.adminDeleteQuestion(id);
      setMessage('Question deleted');
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-2">Admin Panel</h1>
      <p className="text-slate-500 text-sm mb-6">Manage practice test questions</p>

      {error && (
        <div className="bg-red-50 text-red-700 px-3 py-2 rounded mb-4 text-sm">{error}</div>
      )}
      {message && (
        <div className="bg-green-50 text-green-700 px-3 py-2 rounded mb-4 text-sm">{message}</div>
      )}

      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="font-semibold text-slate-800 mb-4">
          {editingId ? 'Edit Question' : 'Add New Question'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-slate-600 mb-1">Category</label>
              <select
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                required
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">Correct Answer</label>
              <select
                name="correctOption"
                value={form.correctOption}
                onChange={handleChange}
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
              >
                {['A', 'B', 'C', 'D'].map((o) => (
                  <option key={o} value={o}>
                    Option {o}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-600 mb-1">Question</label>
            <textarea
              name="questionText"
              value={form.questionText}
              onChange={handleChange}
              required
              rows={2}
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
          </div>

          {['A', 'B', 'C', 'D'].map((opt) => (
            <div key={opt}>
              <label className="block text-sm text-slate-600 mb-1">Option {opt}</label>
              <input
                name={`option${opt}`}
                value={form[`option${opt}`]}
                onChange={handleChange}
                required
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
              />
            </div>
          ))}

          <div>
            <label className="block text-sm text-slate-600 mb-1">Explanation (optional)</label>
            <textarea
              name="explanation"
              value={form.explanation}
              onChange={handleChange}
              rows={2}
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm"
            >
              {editingId ? 'Update Question' : 'Add Question'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={handleCancel}
                className="border border-slate-300 px-4 py-2 rounded text-sm"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-4 py-3 border-b border-slate-200">
          <h2 className="font-semibold text-slate-800">All Questions ({questions.length})</h2>
        </div>

        <div className="divide-y divide-slate-100">
          {questions.map((q) => (
            <div key={q.id} className="px-4 py-3 text-sm">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                    {q.category_name}
                  </span>
                  <p className="font-medium text-slate-800 mt-1">{q.question_text}</p>
                  <p className="text-slate-500 mt-1">
                    Answer: {q.correct_option} — {q[`option_${q.correct_option.toLowerCase()}`]}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => handleEdit(q)}
                    className="text-blue-600 hover:underline text-xs"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(q.id)}
                    className="text-red-600 hover:underline text-xs"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
