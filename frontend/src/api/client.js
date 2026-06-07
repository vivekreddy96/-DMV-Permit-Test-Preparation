const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('token');
}

async function request(url, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${url}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message = data.error || data.errors?.[0]?.msg || 'Request failed';
    throw new Error(message);
  }

  return data;
}

export const api = {
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => request('/auth/me'),
  getCategories: () => request('/categories'),
  getQuestions: (categoryId) => request(`/tests/questions/${categoryId}`),
  submitTest: (body) => request('/tests/submit', { method: 'POST', body: JSON.stringify(body) }),
  getProgress: () => request('/tests/progress'),
  getReview: (attemptId) => request(`/tests/review/${attemptId}`),
  adminGetQuestions: () => request('/admin/questions'),
  adminGetCategories: () => request('/admin/categories'),
  adminAddQuestion: (body) => request('/admin/questions', { method: 'POST', body: JSON.stringify(body) }),
  adminUpdateQuestion: (id, body) =>
    request(`/admin/questions/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  adminDeleteQuestion: (id) => request(`/admin/questions/${id}`, { method: 'DELETE' }),
};
