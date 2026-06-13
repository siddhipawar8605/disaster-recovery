import { Link } from 'react-router-dom';
import { MapPin, Clock, User, ArrowUpRight } from 'lucide-react';
import { SeverityBadge, StatusBadge } from './ui.jsx';
import { timeAgo } from '../lib/format.js';

export default function DisasterCard({ r, footer }) {
  return (
    <div className="glass glass-hover group overflow-hidden">
      {r.image_url && (
        <div className="relative h-36 overflow-hidden">
          <img src={r.image_url} alt={r.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/30 to-transparent" />
          <div className="absolute left-3 top-3"><SeverityBadge level={r.severity} /></div>
        </div>
      )}
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              {!r.image_url && <SeverityBadge level={r.severity} />}
              <StatusBadge status={r.status} />
              {r.distance_km != null && (
                <span className="chip text-brand-200">{Number(r.distance_km).toFixed(1)} km away</span>
              )}
            </div>
            <Link to={`/disaster/${r.id}`} className="block truncate font-display text-base font-semibold text-white hover:text-brand-200">
              {r.title}
            </Link>
          </div>
          <Link to={`/disaster/${r.id}`} className="grid h-8 w-8 flex-none place-items-center rounded-lg border border-white/10 bg-white/5 text-slate-400 transition group-hover:text-brand-300">
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <p className="mt-1.5 line-clamp-2 text-sm text-slate-400">{r.description}</p>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
          {r.location && <span className="flex items-center gap-1"><MapPin size={12} /> {r.location}</span>}
          <span className="flex items-center gap-1"><Clock size={12} /> {timeAgo(r.created_at)}</span>
          {r.volunteer_name && <span className="flex items-center gap-1 text-brand-300"><User size={12} /> {r.volunteer_name}</span>}
        </div>

        {footer && <div className="mt-4 border-t border-white/10 pt-3">{footer}</div>}
      </div>
    </div>
  );
}
