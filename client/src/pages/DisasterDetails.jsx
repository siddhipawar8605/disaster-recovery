import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft, MapPin, Clock, User, Phone, Sparkles, Navigation, Brain, ShieldCheck,
} from 'lucide-react';
import api from '../lib/api.js';
import { useSocket } from '../context/SocketContext.jsx';
import MapView from '../components/MapView.jsx';
import { PageLoader, SeverityBadge, StatusBadge, SectionTitle } from '../components/ui.jsx';
import { formatDate } from '../lib/format.js';

export default function DisasterDetails() {
  const { id } = useParams();
  const { socket } = useSocket();
  const [r, setR] = useState(null);

  const load = () => api.get(`/requests/${id}`).then(({ data }) => setR(data));
  useEffect(() => { load(); }, [id]);

  useEffect(() => {
    const s = socket.current;
    if (!s) return;
    const onUpdate = ({ id: rid }) => { if (Number(rid) === Number(id)) load(); };
    s.on('request:updated', onUpdate);
    return () => s.off('request:updated', onUpdate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, id]);

  if (!r) return <PageLoader />;

  return (
    <div className="mx-auto max-w-6xl space-y-6 animate-fade-up">
      <Link to=".." onClick={(e) => { e.preventDefault(); history.back(); }} className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white">
        <ArrowLeft size={16} /> Back
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* Main */}
        <div className="space-y-6">
          <div className="glass overflow-hidden">
            {r.image_url && (
              <div className="relative h-60">
                <img src={r.image_url} alt={r.title} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-900 to-transparent" />
              </div>
            )}
            <div className="p-6">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <SeverityBadge level={r.severity} />
                <StatusBadge status={r.status} />
              </div>
              <h1 className="font-display text-2xl font-bold text-white">{r.title}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-400">
                {r.location && <span className="flex items-center gap-1"><MapPin size={14} /> {r.location}</span>}
                <span className="flex items-center gap-1"><Clock size={14} /> {formatDate(r.created_at)}</span>
                <span className="flex items-center gap-1"><User size={14} /> {r.victim_name}</span>
              </div>
              <p className="mt-4 leading-relaxed text-slate-300">{r.description}</p>
            </div>
          </div>

          {/* AI analysis */}
          <div className="glass p-6">
            <SectionTitle title={<span className="flex items-center gap-2"><Brain size={18} className="text-brand-300" /> AI assessment</span>} />
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="label mb-0">Severity</span><SeverityBadge level={r.severity} />
              </div>
              {r.ai_resources?.length > 0 && (
                <div>
                  <p className="label">Suggested resources</p>
                  <div className="flex flex-wrap gap-1.5">{r.ai_resources.map((x) => <span key={x} className="chip"><Sparkles size={11} className="text-brand-300" /> {x}</span>)}</div>
                </div>
              )}
              {r.ai_recommend && (
                <div>
                  <p className="label">Recommended response</p>
                  <p className="rounded-xl bg-ink-900/60 p-4 text-sm leading-relaxed text-slate-300">{r.ai_recommend}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="glass p-5">
            <h3 className="mb-3 font-display font-semibold text-white">Location</h3>
            <MapView disasters={[r]} height={240} />
            <a target="_blank" rel="noreferrer"
              href={`https://www.google.com/maps/dir/?api=1&destination=${r.latitude},${r.longitude}`}
              className="btn-ghost mt-3 w-full"><Navigation size={15} /> Get directions</a>
          </div>

          <div className="glass p-5">
            <h3 className="mb-3 font-display font-semibold text-white">Assigned responder</h3>
            {r.volunteer_name ? (
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <div className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-brand-500/30 to-iris-500/20 text-white">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <p className="font-semibold text-white">{r.volunteer_name}</p>
                  <p className="text-xs text-slate-400">Status: {(r.assignment_status || r.status).replace('_', ' ')}</p>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-white/15 p-4 text-center text-sm text-slate-400">
                Awaiting a volunteer to accept this report.
              </div>
            )}
            {r.progress_note && (
              <div className="mt-3">
                <p className="label">Latest update</p>
                <p className="rounded-lg bg-ink-900/60 p-3 text-sm text-slate-300">{r.progress_note}</p>
              </div>
            )}
          </div>

          {r.victim_phone && (
            <div className="glass flex items-center gap-3 p-5">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 text-brand-300"><Phone size={16} /></div>
              <div>
                <p className="text-xs text-slate-400">Reporter contact</p>
                <p className="font-semibold text-white">{r.victim_phone}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
