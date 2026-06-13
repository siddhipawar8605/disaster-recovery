import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, FileWarning, Clock, CheckCircle2, Activity } from 'lucide-react';
import api from '../lib/api.js';
import { useSocket } from '../context/SocketContext.jsx';
import { StatCard, SectionTitle, PageLoader, EmptyState } from '../components/ui.jsx';
import DisasterCard from '../components/DisasterCard.jsx';
import toast from 'react-hot-toast';

export default function VictimDashboard() {
  const { socket } = useSocket();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/requests/mine').then(({ data }) => setReports(data)).finally(() => setLoading(false));
  }, []);

  // Live status updates on my reports.
  useEffect(() => {
    const s = socket.current;
    if (!s) return;
    const onUpdate = ({ id, status }) => {
      setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      toast(`Report #${id} → ${status.replace('_', ' ')}`, { icon: '🔔' });
    };
    s.on('request:updated', onUpdate);
    s.on('notification', (n) => toast(n.title, { icon: '🔔' }));
    return () => { s.off('request:updated', onUpdate); };
  }, [socket]);

  if (loading) return <PageLoader />;

  const active = reports.filter((r) => ['pending', 'assigned', 'in_progress'].includes(r.status)).length;
  const completed = reports.filter((r) => r.status === 'completed').length;

  return (
    <div className="mx-auto max-w-6xl space-y-8 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Your reports</h1>
          <p className="mt-1 text-slate-400">Track every incident you've reported and its live status.</p>
        </div>
        <Link to="/report" className="btn-primary"><PlusCircle size={16} /> Report a disaster</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={FileWarning} label="Total reports" value={reports.length} accent="iris" />
        <StatCard icon={Activity} label="Active" value={active} accent="rose" />
        <StatCard icon={CheckCircle2} label="Resolved" value={completed} accent="emerald" />
      </div>

      <div>
        <SectionTitle title="Recent reports" subtitle="Newest first" />
        {reports.length === 0 ? (
          <EmptyState
            icon={FileWarning}
            title="No reports yet"
            hint="When you report a disaster it will appear here with live status and your assigned volunteer."
            action={<Link to="/report" className="btn-primary"><PlusCircle size={16} /> Report your first incident</Link>}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {reports.map((r) => <DisasterCard key={r.id} r={r} />)}
          </div>
        )}
      </div>
    </div>
  );
}
