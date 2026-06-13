import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, AlertTriangle, Activity, CheckCircle2, ArrowUpRight, Radio } from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';
import api from '../lib/api.js';
import { useSocket } from '../context/SocketContext.jsx';
import { StatCard, SectionTitle, PageLoader } from '../components/ui.jsx';
import DisasterCard from '../components/DisasterCard.jsx';

export default function AdminDashboard() {
  const { socket } = useSocket();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);

  async function load() {
    const [{ data: s }, { data: r }] = await Promise.all([
      api.get('/admin/stats'),
      api.get('/requests'),
    ]);
    setStats(s);
    setRecent(r.slice(0, 6));
  }

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const sock = socket.current;
    if (!sock) return;
    const refresh = () => load();
    sock.on('disaster:new', (r) => { setRecent((p) => [r, ...p].slice(0, 6)); load(); });
    sock.on('request:updated', refresh);
    return () => { sock.off('disaster:new'); sock.off('request:updated', refresh); };
  }, [socket]);

  if (!stats) return <PageLoader />;

  const trend = (stats.trend || []).map((d) => ({
    day: new Date(d.day).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    count: Number(d.count),
  }));

  return (
    <div className="mx-auto max-w-7xl space-y-8 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Operations overview</h1>
          <p className="mt-1 text-slate-400">Real-time command view of the entire response network.</p>
        </div>
        <span className="chip text-emerald-300"><Radio size={13} /> Live updates active</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Total users" value={stats.users.total_users} sub={`${stats.users.volunteers} volunteers`} accent="iris" />
        <StatCard icon={AlertTriangle} label="Pending" value={stats.requests.pending || 0} accent="rose" />
        <StatCard icon={Activity} label="Active rescues" value={stats.requests.active || 0} accent="brand" />
        <StatCard icon={CheckCircle2} label="Completed" value={stats.requests.completed || 0} accent="emerald" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        {/* Trend chart */}
        <div className="glass p-6">
          <SectionTitle title="Reports — last 14 days" subtitle="Incident volume trend"
            action={<Link to="/admin/analytics" className="text-sm text-brand-300 hover:text-brand-200 flex items-center gap-1">Full analytics <ArrowUpRight size={14} /></Link>} />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ left: -20, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="count" stroke="#22d3ee" strokeWidth={2.5} fill="url(#area)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Severity breakdown */}
        <div className="glass p-6">
          <SectionTitle title="By severity" subtitle="Current distribution" />
          <div className="space-y-3">
            {['Critical', 'High', 'Medium', 'Low'].map((lvl) => {
              const found = stats.bySeverity.find((x) => x.severity === lvl);
              const count = found ? Number(found.count) : 0;
              const total = stats.requests.total_requests || 1;
              const pct = Math.round((count / total) * 100);
              const colors = { Critical: 'bg-rose-400', High: 'bg-orange-400', Medium: 'bg-amber-400', Low: 'bg-emerald-400' };
              return (
                <div key={lvl}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="text-slate-300">{lvl}</span>
                    <span className="text-slate-400">{count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/5">
                    <div className={`h-full rounded-full ${colors[lvl]}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <Link to="/admin/map" className="btn-ghost mt-6 w-full">View live map</Link>
        </div>
      </div>

      <div>
        <SectionTitle title="Latest incidents" action={<Link to="/admin/map" className="text-sm text-brand-300 hover:text-brand-200">View all</Link>} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recent.map((r) => <DisasterCard key={r.id} r={r} />)}
        </div>
      </div>
    </div>
  );
}

const tooltipStyle = {
  background: 'rgba(15,23,41,0.95)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 12,
  color: '#e2e8f0',
};
