import { useEffect, useState } from 'react';
import { Trash2, Search, ShieldCheck, HeartHandshake, Siren } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api.js';
import { PageLoader, EmptyState } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const ROLE_BADGE = {
  admin: { icon: ShieldCheck, cls: 'text-iris-400 bg-iris-500/10' },
  volunteer: { icon: HeartHandshake, cls: 'text-brand-300 bg-brand-400/10' },
  victim: { icon: Siren, cls: 'text-rose-300 bg-rose-500/10' },
};

export default function ManageUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState(null);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');

  const load = () => api.get('/admin/users').then(({ data }) => setUsers(data));
  useEffect(() => { load(); }, []);

  async function changeRole(id, role) {
    await api.patch(`/admin/users/${id}/role`, { role });
    toast.success('Role updated');
    load();
  }
  async function remove(id) {
    if (!confirm('Delete this user? This cannot be undone.')) return;
    await api.delete(`/admin/users/${id}`).then(() => { toast.success('User deleted'); load(); })
      .catch((e) => toast.error(e.response?.data?.message || 'Delete failed'));
  }

  if (!users) return <PageLoader />;

  const filtered = users.filter((u) =>
    (filter === 'all' || u.role === filter) &&
    (u.name.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Manage users</h1>
        <p className="mt-1 text-slate-400">{users.length} accounts · adjust roles or remove users.</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={q} onChange={(e) => setQ(e.target.value)} className="field pl-10" placeholder="Search by name or email" />
        </div>
        <div className="flex gap-1 rounded-xl border border-white/10 bg-white/5 p-1">
          {['all', 'victim', 'volunteer', 'admin'].map((r) => (
            <button key={r} onClick={() => setFilter(r)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${filter === r ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}>
              {r}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Search} title="No users found" hint="Try a different search or filter." />
      ) : (
        <div className="glass overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Phone</th>
                  <th className="px-5 py-3 font-semibold">Joined</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => {
                  const badge = ROLE_BADGE[u.role];
                  const Icon = badge.icon;
                  return (
                    <tr key={u.id} className="border-b border-white/5 transition hover:bg-white/[0.03]">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-iris-500/30 to-brand-400/20 text-sm font-bold text-white">
                            {u.name[0]}
                          </div>
                          <div>
                            <p className="font-medium text-white">{u.name}</p>
                            <p className="text-xs text-slate-500">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${badge.cls}`}>
                          <Icon size={12} /> {u.role}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-400">{u.phone || '—'}</td>
                      <td className="px-5 py-3.5 text-slate-400">{new Date(u.created_at).toLocaleDateString()}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <select value={u.role} onChange={(e) => changeRole(u.id, e.target.value)}
                            className="rounded-lg border border-white/10 bg-ink-900 px-2 py-1.5 text-xs text-slate-200 outline-none">
                            <option value="victim">Victim</option>
                            <option value="volunteer">Volunteer</option>
                            <option value="admin">Admin</option>
                          </select>
                          <button onClick={() => remove(u.id)} disabled={u.id === me.id}
                            className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-white/5 text-slate-400 transition hover:bg-rose-500 hover:text-white disabled:opacity-30">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
