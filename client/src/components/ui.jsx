import { motion } from 'framer-motion';

// ── Severity badge ────────────────────────────────────────────
const SEVERITY = {
  Low:      { ring: 'ring-emerald-400/30', text: 'text-emerald-300', dot: 'bg-emerald-400', bg: 'bg-emerald-400/10' },
  Medium:   { ring: 'ring-amber-400/30',   text: 'text-amber-300',   dot: 'bg-amber-400',   bg: 'bg-amber-400/10' },
  High:     { ring: 'ring-orange-400/30',  text: 'text-orange-300',  dot: 'bg-orange-400',  bg: 'bg-orange-400/10' },
  Critical: { ring: 'ring-rose-400/40',    text: 'text-rose-300',    dot: 'bg-rose-400',    bg: 'bg-rose-500/15' },
};

export function SeverityBadge({ level = 'Medium' }) {
  const s = SEVERITY[level] || SEVERITY.Medium;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${s.bg} ${s.text} ${s.ring}`}>
      <span className={`relative flex h-1.5 w-1.5`}>
        {level === 'Critical' && (
          <span className={`absolute inline-flex h-full w-full animate-ping rounded-full ${s.dot} opacity-75`} />
        )}
        <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${s.dot}`} />
      </span>
      {level}
    </span>
  );
}

// ── Status badge ──────────────────────────────────────────────
const STATUS = {
  pending:     { text: 'text-slate-300', bg: 'bg-white/5', label: 'Pending' },
  assigned:    { text: 'text-brand-200', bg: 'bg-brand-400/10', label: 'Assigned' },
  in_progress: { text: 'text-iris-400', bg: 'bg-iris-500/10', label: 'In progress' },
  completed:   { text: 'text-emerald-300', bg: 'bg-emerald-400/10', label: 'Completed' },
  cancelled:   { text: 'text-rose-300', bg: 'bg-rose-500/10', label: 'Cancelled' },
};
export function StatusBadge({ status = 'pending' }) {
  const s = STATUS[status] || STATUS.pending;
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${s.bg} ${s.text}`}>{s.label}</span>;
}

// ── Stat card ─────────────────────────────────────────────────
export function StatCard({ icon: Icon, label, value, accent = 'brand', sub }) {
  const accents = {
    brand: 'from-brand-500/20 to-brand-400/5 text-brand-300',
    iris: 'from-iris-500/20 to-iris-400/5 text-iris-400',
    rose: 'from-rose-500/20 to-rose-400/5 text-rose-300',
    emerald: 'from-emerald-500/20 to-emerald-400/5 text-emerald-300',
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="glass glass-hover p-5"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
          <p className="mt-2 font-display text-3xl font-bold text-white">{value}</p>
          {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
        </div>
        {Icon && (
          <div className={`grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br ${accents[accent]}`}>
            <Icon size={20} />
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ── Spinner / loaders ─────────────────────────────────────────
export function Spinner({ size = 18 }) {
  return (
    <span
      className="inline-block animate-spin rounded-full border-2 border-white/20 border-t-brand-400"
      style={{ width: size, height: size }}
    />
  );
}

export function PageLoader({ label = 'Loading' }) {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <div className="flex flex-col items-center gap-3 text-slate-400">
        <Spinner size={28} />
        <p className="text-sm">{label}…</p>
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, hint, action }) {
  return (
    <div className="glass grid place-items-center px-6 py-16 text-center">
      {Icon && (
        <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-white/5 text-slate-400">
          <Icon size={26} />
        </div>
      )}
      <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
      {hint && <p className="mt-1 max-w-sm text-sm text-slate-400">{hint}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

// ── Section header ────────────────────────────────────────────
export function SectionTitle({ title, subtitle, action }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-xl font-bold text-white">{title}</h2>
        {subtitle && <p className="mt-0.5 text-sm text-slate-400">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
