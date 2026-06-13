import { Link } from 'react-router-dom';

export default function Logo({ to = '/' }) {
  return (
    <Link to={to} className="group flex items-center gap-2.5">
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-iris-500 shadow-glow">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round">
          <path d="M12 4 L20 18 H4 Z" />
          <circle cx="12" cy="15" r="1.1" fill="currentColor" stroke="none" />
          <path d="M12 9 v3.5" strokeLinecap="round" />
        </svg>
        <span className="absolute inset-0 rounded-xl ring-1 ring-white/20" />
      </span>
      <span className="font-display text-lg font-bold tracking-tight text-white">
        Disaster<span className="gradient-text">Connect</span>
      </span>
    </Link>
  );
}
