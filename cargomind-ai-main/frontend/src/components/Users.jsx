import { useEffect, useState } from 'react';
import { aiService } from '../services/api';

const ROLES = ['admin', 'inspector', 'viewer'];
const FIELD = 'bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-primary/50';
const EMPTY = { username: '', password: '', role: 'viewer' };

function RoleSelect(props) {
  return (
    <select {...props} className={FIELD}>
      {ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
    </select>
  );
}

export default function Users({ currentUser }) {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  const load = () => aiService.listUsers().then(setUsers).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const run = async (action) => {
    setError('');
    try {
      await action();
      await load();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  };

  const add = async (e) => {
    e.preventDefault();
    if (await run(() => aiService.createUser(form))) setForm(EMPTY);
  };

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <div className="space-y-6 max-w-3xl">
      <p className="text-sm text-textMuted">Admins manage users. Inspectors add shipments, inspect seals and use the AI chat. Viewers can only read.</p>

      <form onSubmit={add} className="glass-panel p-6 rounded-2xl flex flex-wrap gap-3 items-center">
        <input required pattern="[a-z0-9._\-]{3,30}" title="3 to 30 lowercase letters, digits, dots, dashes or underscores" aria-label="Username" placeholder="Username" autoComplete="off" value={form.username} onChange={set('username')} className={FIELD} />
        <input required type="password" minLength={10} aria-label="Password" placeholder="Password (10+ characters)" autoComplete="new-password" value={form.password} onChange={set('password')} className={FIELD} />
        <RoleSelect aria-label="Role" value={form.role} onChange={set('role')} />
        <button type="submit" className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-bold">Add user</button>
      </form>

      {error && <p role="alert" className="text-sm text-danger">{error}</p>}

      <ul className="glass-panel rounded-2xl divide-y divide-white/5">
        {users.map((user) => (
          <li key={user.username} className="flex flex-wrap items-center gap-3 p-4">
            <span className="flex-1 min-w-32 break-all text-sm font-bold">{user.username}</span>
            {user.username === currentUser ? (
              <span className="text-xs text-textMuted">{user.role} (you)</span>
            ) : (
              <>
                <RoleSelect aria-label={`Role of ${user.username}`} value={user.role} onChange={(e) => run(() => aiService.changeRole(user.username, e.target.value))} />
                <button
                  onClick={() => window.confirm(`Delete ${user.username}? This cannot be undone.`) && run(() => aiService.deleteUser(user.username))}
                  className="text-xs text-danger hover:underline"
                >
                  Delete
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
