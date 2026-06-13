import { useEffect, useState, useCallback } from 'react';
import { Crosshair, HandHelping, ListChecks, CheckCircle2, RefreshCw, Navigation } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api.js';
import { useSocket } from '../context/SocketContext.jsx';
import { StatCard, SectionTitle, Spinner, EmptyState } from '../components/ui.jsx';
import DisasterCard from '../components/DisasterCard.jsx';
import { StatusBadge } from '../components/ui.jsx';

export default function VolunteerDashboard() {
  const { socket } = useSocket();
  const [coords, setCoords] = useState({ lat: 19.076, lng: 72.8777 });
  const [nearby, setNearby] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('nearby');

  const loadNearby = useCallback(async (c = coords) => {
    const { data } = await api.get('/requests/nearby', { params: { lat: c.lat, lng: c.lng, radius: 100 } });
    setNearby(data);
  }, [coords]);

  const loadAssignments = useCallback(async () => {
    const { data } = await api.get('/assignments/mine');
    setAssignments(data);
  }, []);

  useEffect(() => {
    Promise.all([loadNearby(), loadAssignments()]).finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Live: new disaster reports pop in.
  useEffect(() => {
    const s = socket.current;
    if (!s) return;
    const onNew = (r) => {
      setNearby((prev) => [r, ...prev.filter((x) => x.id !== r.id)]);
      toast(`New ${r.severity} report: ${r.title}`, { icon: '🚨' });
    };
    s.on('disaster:new', onNew);
    return () => s.off('disaster:new', onNew);
  }, [socket]);

  function locate() {
    if (!navigator.geolocation) return toast.error('Geolocation unavailable');
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const c = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setCoords(c);
      await api.patch('/auth/location', { latitude: c.lat, longitude: c.lng, is_available: true }).catch(() => {});
      await loadNearby(c);
      toast.success('Location updated');
    }, () => toast.error('Location denied'));
  }

  async function accept(id) {
    try {
      await api.post(`/assignments/${id}/accept`);
      toast.success('You accepted this report');
      setNearby((prev) => prev.filter((r) => r.id !== id));
      loadAssignments();
      setTab('assignments');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not accept');
    }
  }

  async function updateProgress(id, status, note) {
    try {
      await api.patch(`/assignments/${id}/progress`, { status, progress_note: note });
      toast.success(status === 'completed' ? 'Marked completed' : 'Progress updated');
      loadAssignments();
    } catch {
      toast.error('Update failed');
    }
  }

  const activeCount = assignments.filter((a) => a.assignment_status !== 'completed').length;
  const doneCount = assignments.filter((a) => a.assignment_status === 'completed').length;

  return (
    <div className="mx-auto max-w-6xl space-y-8 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Volunteer console</h1>
          <p className="mt-1 text-slate-400">Respond to nearby incidents and update rescue progress.</p>
        </div>
        <button onClick={locate} className="btn-primary"><Crosshair size={16} /> Update my location</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={HandHelping} label="Open nearby" value={nearby.length} accent="rose" />
        <StatCard icon={ListChecks} label="Active rescues" value={activeCount} accent="iris" />
        <StatCard icon={CheckCircle2} label="Completed" value={doneCount} accent="emerald" />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-xl border border-white/10 bg-white/5 p-1">
        {[['nearby', `Nearby reports (${nearby.length})`], ['assignments', `My rescues (${assignments.length})`]].map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)}
            className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition ${tab === k ? 'bg-gradient-to-r from-brand-500/30 to-iris-500/20 text-white' : 'text-slate-400 hover:text-white'}`}>
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid place-items-center py-16"><Spinner size={26} /></div>
      ) : tab === 'nearby' ? (
        nearby.length === 0 ? (
          <EmptyState icon={HandHelping} title="No open reports nearby" hint="New incidents appear here in real time. Update your location to refine results."
            action={<button onClick={() => loadNearby()} className="btn-ghost"><RefreshCw size={15} /> Refresh</button>} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {nearby.map((r) => (
              <DisasterCard key={r.id} r={r}
                footer={
                  <div className="flex gap-2">
                    <button onClick={() => accept(r.id)} className="btn-primary flex-1 py-2 text-xs"><HandHelping size={14} /> Accept</button>
                    <a target="_blank" rel="noreferrer"
                      href={`https://www.google.com/maps/dir/?api=1&destination=${r.latitude},${r.longitude}`}
                      className="btn-ghost py-2 text-xs"><Navigation size={14} /> Route</a>
                  </div>
                } />
            ))}
          </div>
        )
      ) : assignments.length === 0 ? (
        <EmptyState icon={ListChecks} title="No active rescues" hint="Accept a nearby report to start coordinating a response." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {assignments.map((a) => <AssignmentCard key={a.id} a={a} onUpdate={updateProgress} />)}
        </div>
      )}
    </div>
  );
}

function AssignmentCard({ a, onUpdate }) {
  const [note, setNote] = useState('');
  const done = a.assignment_status === 'completed';
  return (
    <div className="glass p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-display font-semibold text-white">{a.title}</h3>
          <p className="text-xs text-slate-400">{a.location} · {a.victim_name}</p>
        </div>
        <StatusBadge status={a.assignment_status} />
      </div>
      <p className="mt-2 line-clamp-2 text-sm text-slate-400">{a.description}</p>

      {a.victim_phone && <p className="mt-2 text-xs text-brand-300">📞 {a.victim_phone}</p>}

      {!done && (
        <div className="mt-4 space-y-2">
          <input value={note} onChange={(e) => setNote(e.target.value)} className="field text-sm" placeholder="Progress note (optional)" />
          <div className="flex gap-2">
            <button onClick={() => onUpdate(a.id, 'in_progress', note)} className="btn-ghost flex-1 py-2 text-xs">Update progress</button>
            <button onClick={() => onUpdate(a.id, 'completed', note)} className="btn-primary flex-1 py-2 text-xs"><CheckCircle2 size={14} /> Complete</button>
          </div>
        </div>
      )}
      {done && <p className="mt-3 flex items-center gap-1.5 text-sm text-emerald-300"><CheckCircle2 size={15} /> Rescue completed</p>}
    </div>
  );
}
