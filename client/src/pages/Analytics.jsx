import { useEffect, useState } from 'react';
import {
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, Tooltip, CartesianGrid, Legend,
} from 'recharts';
import api from '../lib/api.js';
import { PageLoader, SectionTitle, StatCard } from '../components/ui.jsx';
import { TrendingUp, PieChart as PieIcon, BarChart3, Gauge } from 'lucide-react';

const SEV_COLORS = { Critical: '#fb7185', High: '#fb923c', Medium: '#fbbf24', Low: '#34d399' };
const STATUS_COLORS = ['#94a3b8', '#22d3ee', '#818cf8', '#34d399', '#fb7185'];

const tooltipStyle = {
  background: 'rgba(15,23,41,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#e2e8f0',
};

export default function Analytics() {
  const [stats, setStats] = useState(null);

  useEffect(() => { api.get('/admin/stats').then(({ data }) => setStats(data)); }, []);
  if (!stats) return <PageLoader />;

  const sev = stats.bySeverity.map((s) => ({ name: s.severity, value: Number(s.count) }));
  const status = stats.byStatus.map((s) => ({ name: s.status.replace('_', ' '), value: Number(s.count) }));
  const trend = (stats.trend || []).map((d) => ({
    day: new Date(d.day).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    count: Number(d.count),
  }));
  const total = stats.requests.total_requests || 0;
  const resolution = total ? Math.round((Number(stats.requests.completed || 0) / total) * 100) : 0;

  return (
    <div className="mx-auto max-w-7xl space-y-8 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Analytics</h1>
        <p className="mt-1 text-slate-400">Operational insights across all incidents and responders.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={BarChart3} label="Total incidents" value={total} accent="iris" />
        <StatCard icon={Gauge} label="Resolution rate" value={`${resolution}%`} accent="emerald" />
        <StatCard icon={TrendingUp} label="Active now" value={stats.requests.active || 0} accent="brand" />
        <StatCard icon={PieIcon} label="Volunteers" value={stats.users.volunteers || 0} accent="rose" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Severity bar */}
        <div className="glass p-6">
          <SectionTitle title="Incidents by severity" />
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sev} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {sev.map((s) => <Cell key={s.name} fill={SEV_COLORS[s.name] || '#22d3ee'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status pie */}
        <div className="glass p-6">
          <SectionTitle title="Status distribution" />
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={status} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3}>
                  {status.map((_, i) => <Cell key={i} fill={STATUS_COLORS[i % STATUS_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Trend line full width */}
      <div className="glass p-6">
        <SectionTitle title="Report volume — last 14 days" />
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trend} margin={{ left: -20, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="count" stroke="#818cf8" strokeWidth={3} dot={{ fill: '#818cf8', r: 3 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
