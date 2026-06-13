import { useEffect, useState } from 'react';
import { MapPin, Users, Radio } from 'lucide-react';
import api from '../lib/api.js';
import { useSocket } from '../context/SocketContext.jsx';
import MapView from '../components/MapView.jsx';
import { PageLoader, SeverityBadge, StatusBadge } from '../components/ui.jsx';

export default function LiveMap() {
  const { socket } = useSocket();
  const [data, setData] = useState(null);

  const load = () => api.get('/admin/map').then(({ data }) => setData(data));
  useEffect(() => { load(); }, []);

  useEffect(() => {
    const s = socket.current;
    if (!s) return;
    s.on('disaster:new', load);
    s.on('request:updated', load);
    return () => { s.off('disaster:new', load); s.off('request:updated', load); };
  }, [socket]);

  if (!data) return <PageLoader />;

  return (
    <div className="mx-auto max-w-7xl space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Live operations map</h1>
          <p className="mt-1 text-slate-400">{data.disasters.length} active incidents · {data.volunteers.length} volunteers tracked.</p>
        </div>
        <span className="chip text-emerald-300"><Radio size={13} /> Live</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <MapView disasters={data.disasters} volunteers={data.volunteers} height={560} />

        <div className="glass max-h-[560px] overflow-y-auto p-4">
          <h3 className="mb-3 flex items-center gap-2 font-display font-semibold text-white">
            <MapPin size={16} className="text-rose-300" /> Active incidents
          </h3>
          <div className="space-y-2">
            {data.disasters.map((d) => (
              <div key={d.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-medium text-white">{d.title}</p>
                  <SeverityBadge level={d.severity} />
                </div>
                <div className="mt-1.5 flex items-center justify-between">
                  <p className="text-xs text-slate-500">{d.location || `${Number(d.latitude).toFixed(3)}, ${Number(d.longitude).toFixed(3)}`}</p>
                  <StatusBadge status={d.status} />
                </div>
              </div>
            ))}
            {data.disasters.length === 0 && <p className="py-6 text-center text-sm text-slate-500">No active incidents.</p>}
          </div>

          <h3 className="mb-3 mt-5 flex items-center gap-2 font-display font-semibold text-white">
            <Users size={16} className="text-brand-300" /> Volunteers
          </h3>
          <div className="space-y-1.5">
            {data.volunteers.map((v) => (
              <div key={v.id} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm">
                <span className={`h-2 w-2 rounded-full ${v.is_available ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                <span className="text-slate-300">{v.name}</span>
              </div>
            ))}
            {data.volunteers.length === 0 && <p className="text-sm text-slate-500">No volunteer locations yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
