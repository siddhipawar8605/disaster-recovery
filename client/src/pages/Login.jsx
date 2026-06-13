import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthShell from '../components/AuthShell.jsx';
import { Spinner } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const DEMO = [
  { role: 'Admin', email: 'admin@disasterconnect.io' },
  { role: 'Volunteer', email: 'volunteer@disasterconnect.io' },
  { role: 'Victim', email: 'victim@disasterconnect.io' },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(`/${user.role}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Sign in to your command center"
      subtitle="Access your role-based dashboard."
      footer={<>New here? <Link to="/register" className="font-semibold text-brand-300 hover:text-brand-200">Create an account</Link></>}
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Email</label>
          <div className="relative">
            <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="email" required value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="field pl-10" placeholder="you@example.com"
            />
          </div>
        </div>
        <div>
          <label className="label">Password</label>
          <div className="relative">
            <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="password" required value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="field pl-10" placeholder="••••••••"
            />
          </div>
        </div>
        <button disabled={loading} className="btn-primary w-full py-3">
          {loading ? <Spinner /> : <>Sign in <ArrowRight size={16} /></>}
        </button>
      </form>

      <div className="mt-6">
        <p className="mb-2 text-center text-xs text-slate-500">Quick demo logins · password: <span className="font-mono text-slate-400">password123</span></p>
        <div className="grid grid-cols-3 gap-2">
          {DEMO.map((d) => (
            <button
              key={d.email}
              onClick={() => setForm({ email: d.email, password: 'password123' })}
              className="rounded-xl border border-white/10 bg-white/5 px-2 py-2 text-xs font-medium text-slate-300 transition hover:border-brand-400/40 hover:text-white"
            >
              {d.role}
            </button>
          ))}
        </div>
      </div>
    </AuthShell>
  );
}
