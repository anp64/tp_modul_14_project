const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

export interface User {
  id: string;
  email: string;
  name?: string;
  [key: string]: unknown;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high';
}

export interface AiResult {
  priority: 'low' | 'medium' | 'high';
  reason: string;
}

async function apiFetch(path: string, options?: RequestInit) {
  return fetch(`${API_URL}${path}`, options);
}

export const api = {
  register: async (email: string, password: string) => {
    const res = await apiFetch('/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error('Register gagal');
    return res.json();
  },

  login: async (email: string, password: string) => {
    const res = await apiFetch('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error('Login gagal');
    return res.json();
  },

  tasks: async (): Promise<Task[]> => {
    const token = localStorage.getItem('token');
    const res = await apiFetch('/tasks', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error('Gagal memuat task');
    return res.json();
  },

  createTask: async (data: {
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high';
  }): Promise<Task> => {
    const token = localStorage.getItem('token');
    const res = await apiFetch('/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Gagal membuat task');
    return res.json();
  },

  deleteTask: async (id: string): Promise<void> => {
    const token = localStorage.getItem('token');
    const res = await apiFetch(`/tasks/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error('Gagal menghapus task');
  },

  suggestPriority: async (title: string, description: string): Promise<AiResult> => {
    const token = localStorage.getItem('token');
    const res = await apiFetch('/ai/suggest-priority', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title, description }),
    });
    if (!res.ok) throw new Error('Gagal meminta saran AI');
    return res.json();
  },
};