const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const message = data?.message || res.statusText;
    throw new Error(message);
  }
  return data;
}

export const api = {
  getTodos: () => request('/todos'),
  createTodo: (title) => request('/todos', { method: 'POST', body: JSON.stringify({ title }) }),
  updateTodoTitle: (id, title) => request(`/todos/${id}`, { method: 'PATCH', body: JSON.stringify({ title }) }),
  deleteTodo: (id) => request(`/todos/${id}`, { method: 'DELETE' }),

  addItem: (todoId, name) => request(`/todos/${todoId}/items`, { method: 'POST', body: JSON.stringify({ name }) }),
  updateItem: (todoId, itemId, name) => request(`/todos/${todoId}/items/${itemId}`, { method: 'PATCH', body: JSON.stringify({ name }) }),
  toggleItem: (todoId, itemId) => request(`/todos/${todoId}/items/${itemId}/toggle`, { method: 'PATCH' }),
  deleteItem: (todoId, itemId) => request(`/todos/${todoId}/items/${itemId}`, { method: 'DELETE' }),
};
