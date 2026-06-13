import { Link } from 'react-router-dom';
import { ShieldCheck, Radio, Brain } from 'lucide-react';
import Logo from './Logo.jsx';

const points = [
  { icon: Brain, t: 'AI triage', d: 'Auto-severity & resource suggestions' },
  { icon: Radio, t: 'Real-time alerts', d: 'Instant dispatch to responders' },
  { icon: ShieldCheck, t: 'Role-based access', d: 'Victim · Volunteer · Admin' },
];

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-white/10 bg-ink-900 p-10 lg:flex">
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-40" />
        <div className="pointer-events-none absolute -left-20 top-1/3 h-96 w-96 rounded-full bg-iris-500/25 blur-[120px]" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-brand-500/20 blur-[120px]" />

        <div className="relative z-10"><Logo /></div>

        <div className="relative z-10 max-w-md">
          <h2 className="font-display text-3xl font-bold leading-tight text-white">
            When seconds matter, <span className="gradient-text">coordination</span> saves lives.
          </h2>
          <p className="mt-4 text-slate-400">
            DisasterConnect unites victims, volunteers and administrators on one real-time platform.
          </p>
          <div className="mt-8 space-y-3">
            {points.map((p) => (
              <div key={p.t} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500/20 to-iris-500/10 text-brand-300">
                  <p.icon size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{p.t}</p>
                  <p className="text-xs text-slate-400">{p.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-500">© {new Date().getFullYear()} DisasterConnect</p>
      </div>

      {/* Right form panel */}
      <div className="relative flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h1 className="font-display text-2xl font-bold text-white">{title}</h1>
          <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
          <div className="mt-7">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-slate-400">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
