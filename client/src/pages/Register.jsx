import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Phone, ArrowRight, Siren, HeartHandshake } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthShell from '../components/AuthShell.jsx';
import { Spinner } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const ROLES = [
  { id: 'victim', label: 'I need help', icon: Siren, hint: 'Report a disaster' },
  { id: 'volunteer', label: "I'll help", icon: HeartHandshake, hint: 'Respond to reports' },
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'victim' });
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await register(form);
      toast.success('Account created!');
      navigate(`/${user.role}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join the response network in seconds."
      footer={<>Already have an account? <Link to="/login" className="font-semibold text-brand-300 hover:text-brand-200">Sign in</Link></>}
    >
      <form onSubmit={submit} className="space-y-4">
        {/* Role selector */}
        <div>
          <label className="label">I am a…</label>
          <div className="grid grid-cols-2 gap-3">
            {ROLES.map((r) => {
              const active = form.role === r.id;
              return (
                <button
                  type="button" key={r.id}
                  onClick={() => setForm({ ...form, role: r.id })}
                  className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                    active ? 'border-brand-400/60 bg-brand-400/10' : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                >
                  <span className={`grid h-9 w-9 place-items-center rounded-lg ${active ? 'bg-brand-400/20 text-brand-200' : 'bg-white/5 text-slate-400'}`}>
                    <r.icon size={16} />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-white">{r.label}</span>
                    <span className="block text-xs text-slate-400">{r.hint}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="label">Full name</label>
          <div className="relative">
            <User size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="field pl-10" placeholder="Jane Doe" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Email</label>
            <div className="relative">
              <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="field pl-10" placeholder="you@example.com" />
            </div>
          </div>
          <div>
            <label className="label">Phone</label>
            <div className="relative">
              <Phone size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="field pl-10" placeholder="Optional" />
            </div>
          </div>
        </div>

        <div>
          <label className="label">Password</label>
          <div className="relative">
            <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input type="password" required minLength={6} value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="field pl-10" placeholder="At least 6 characters" />
          </div>
        </div>

        <button disabled={loading} className="btn-primary w-full py-3">
          {loading ? <Spinner /> : <>Create account <ArrowRight size={16} /></>}
        </button>
      </form>
    </AuthShell>
  );
}
