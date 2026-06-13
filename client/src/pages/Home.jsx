import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, ShieldCheck, Siren, HeartHandshake, Sparkles, Radio,
  MapPinned, Brain, Activity, Zap,
} from 'lucide-react';
import Logo from '../components/Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const features = [
  { icon: Brain, title: 'AI triage engine', desc: 'Every report is instantly graded Low→Critical with suggested resources and a response plan.' },
  { icon: Radio, title: 'Real-time coordination', desc: 'Socket-powered alerts reach volunteers and admins the moment a disaster is reported.' },
  { icon: MapPinned, title: 'Live geospatial map', desc: 'See incidents and responders on one map and route the nearest volunteer in a tap.' },
  { icon: Activity, title: 'Command analytics', desc: 'Severity mix, response trends and live status — a control-room view of the whole operation.' },
];

const roles = [
  { icon: Siren, name: 'Victim', color: 'from-rose-500/20 to-rose-400/5 text-rose-300', points: ['Report incidents with photos & GPS', 'Track assigned volunteer live', 'Get status updates instantly'] },
  { icon: HeartHandshake, name: 'Volunteer', color: 'from-brand-500/20 to-brand-400/5 text-brand-300', points: ['See nearby reports by severity', 'Accept & route to the scene', 'Update rescue progress'] },
  { icon: ShieldCheck, name: 'Admin', color: 'from-iris-500/20 to-iris-400/5 text-iris-400', points: ['Operational dashboard & charts', 'Manage users & volunteers', 'Oversee every active incident'] },
];

export default function Home() {
  const { user } = useAuth();
  const dest = user ? `/${user.role}` : '/register';

  return (
    <div className="relative overflow-hidden">
      {/* backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-40" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[820px] -translate-x-1/2 rounded-full bg-iris-500/20 blur-[140px]" />

      {/* Nav */}
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Logo />
        <div className="flex items-center gap-3">
          {user ? (
            <Link to={dest} className="btn-primary">Open dashboard <ArrowRight size={16} /></Link>
          ) : (
            <>
              <Link to="/login" className="hidden text-sm font-medium text-slate-300 hover:text-white sm:block">Sign in</Link>
              <Link to="/register" className="btn-primary">Get started <ArrowRight size={16} /></Link>
            </>
          )}
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-16 pt-10 text-center sm:pt-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        >
          <span className="chip mx-auto mb-6 text-brand-200">
            <Sparkles size={14} /> AI-assisted disaster response platform
          </span>
          <h1 className="mx-auto max-w-4xl font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-6xl">
            Coordinate rescue in real time with <span className="gradient-text">DisasterConnect</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base text-slate-400 sm:text-lg">
            One command center connecting victims, volunteers and administrators —
            with AI triage, live maps and instant alerts when every second counts.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to={dest} className="btn-primary px-6 py-3 text-base">
              {user ? 'Open dashboard' : 'Launch the platform'} <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn-ghost px-6 py-3 text-base">
              <Zap size={16} /> Try a demo account
            </Link>
          </div>
          <p className="mt-4 text-xs text-slate-500">Demo: admin@disasterconnect.io · password123</p>
        </motion.div>

        {/* Floating preview panel */}
        <motion.div
          initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.7 }}
          className="relative mx-auto mt-16 max-w-5xl"
        >
          <div className="glass overflow-hidden p-2 shadow-glow">
            <div className="grid gap-2 sm:grid-cols-3">
              {[
                { k: 'Active incidents', v: '128', c: 'text-rose-300' },
                { k: 'Volunteers on duty', v: '342', c: 'text-brand-300' },
                { k: 'Avg. response time', v: '6.4m', c: 'text-emerald-300' },
              ].map((s) => (
                <div key={s.k} className="rounded-2xl bg-ink-900/60 p-5 text-left">
                  <p className="text-xs uppercase tracking-wider text-slate-500">{s.k}</p>
                  <p className={`mt-2 font-display text-3xl font-bold ${s.c}`}>{s.v}</p>
                </div>
              ))}
            </div>
            <div className="mt-2 flex items-center gap-3 rounded-2xl bg-ink-900/60 p-4 text-left">
              <span className="relative flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-70" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-rose-400" />
              </span>
              <p className="text-sm text-slate-300">
                <span className="font-semibold text-white">Critical</span> · Building collapse in Andheri — auto-assigned to nearest volunteer
              </p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="glass glass-hover p-5"
            >
              <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-brand-500/20 to-iris-500/10 text-brand-300">
                <f.icon size={20} />
              </div>
              <h3 className="font-display text-base font-semibold text-white">{f.title}</h3>
              <p className="mt-1.5 text-sm text-slate-400">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Roles */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 py-10 pb-24">
        <div className="mb-10 text-center">
          <h2 className="font-display text-3xl font-bold text-white">Built for every responder</h2>
          <p className="mt-2 text-slate-400">Role-based experiences, one connected platform.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {roles.map((r, i) => (
            <motion.div
              key={r.name}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass glass-hover p-6"
            >
              <div className={`mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${r.color}`}>
                <r.icon size={22} />
              </div>
              <h3 className="font-display text-xl font-bold text-white">{r.name}</h3>
              <ul className="mt-4 space-y-2.5">
                {r.points.map((p) => (
                  <li key={p} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-brand-400" /> {p}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        <div className="glass mt-14 flex flex-col items-center gap-4 p-10 text-center">
          <h3 className="font-display text-2xl font-bold text-white">Ready to coordinate your response?</h3>
          <p className="max-w-xl text-slate-400">Create an account in seconds and start reporting, responding, or managing operations.</p>
          <Link to={dest} className="btn-primary mt-2 px-6 py-3 text-base">Get started free <ArrowRight size={18} /></Link>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/10 py-8 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} DisasterConnect · Built for rapid, coordinated disaster response.
      </footer>
    </div>
  );
}
