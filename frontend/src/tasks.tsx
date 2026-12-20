import { useEffect, useState, type FormEvent } from 'react';
import { api, type Task, type AiResult, type User } from './lib/api';

interface TasksProps {
  user: User;
  onLogout: () => void;
}

export default function Tasks({ user, onLogout }: TasksProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [aiResult, setAiResult] = useState<AiResult | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [err, setErr] = useState('');

  async function load() {
    try {
      setTasks(await api.tasks());
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Terjadi kesalahan');
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function addTask(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr('');
    try {
      await api.createTask({ title, description, priority });
      setTitle('');
      setDescription('');
      setPriority('medium');
      setAiResult(null);
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Terjadi kesalahan');
    }
  }

  async function suggest() {
    setErr('');
    setAiResult(null);
    if (title.trim().length < 3) {
      setErr('Judul minimal 3 karakter');
      return;
    }
    setLoadingAi(true);
    try {
      const res = await api.suggestPriority(title, description);
      setAiResult(res);
      setPriority(res.priority);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Terjadi kesalahan');
    } finally {
      setLoadingAi(false);
    }
  }

  async function remove(id: string) {
    try {
      await api.deleteTask(id);
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Terjadi kesalahan');
    }
  }

  return (
    <div style={{ maxWidth: 720, margin: '40px auto', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Task Saya ({user?.email})</h2>
        <button onClick={onLogout}>Logout</button>
      </div>

      <form onSubmit={addTask} style={{ display: 'grid', gap: 8, marginBottom: 16 }}>
        <input
          placeholder="Judul (3–200)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <textarea
          placeholder="Deskripsi (opsional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
        />
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
          >
            <option value="low">low</option>
            <option value="medium">medium</option>
            <option value="high">high</option>
          </select>
          <button type="submit">Tambah Task</button>
          <button type="button" onClick={suggest} disabled={loadingAi}>
            {loadingAi ? 'Meminta AI...' : 'Saran Prioritas AI'}
          </button>
        </div>
      </form>

      {aiResult && (
        <div style={{ background: '#eef6ff', padding: 10, borderRadius: 6, marginBottom: 12 }}>
          <b>AI menyarankan: {aiResult.priority}</b>
          <div style={{ fontSize: 13, color: '#333' }}>{aiResult.reason}</div>
        </div>
      )}

      {err && <p style={{ color: 'red' }}>{err}</p>}

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {tasks.map((t) => (
          <li
            key={t.id}
            style={{ border: '1px solid #ddd', borderRadius: 6, padding: 10, marginBottom: 8 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <b>{t.title}</b>
              <span
                style={{
                  padding: '2px 8px',
                  borderRadius: 10,
                  fontSize: 12,
                  background:
                    t.priority === 'high'
                      ? '#ffd5d5'
                      : t.priority === 'medium'
                      ? '#fff2c2'
                      : '#d9f5d9',
                }}
              >
                {t.priority}
              </span>
            </div>
            {t.description && (
              <p style={{ margin: '6px 0', fontSize: 14 }}>{t.description}</p>
            )}
            <button onClick={() => remove(t.id)} style={{ fontSize: 12 }}>
              Hapus
            </button>
          </li>
        ))}
        {tasks.length === 0 && <p style={{ color: '#888' }}>Belum ada task.</p>}
      </ul>
    </div>
  );
}