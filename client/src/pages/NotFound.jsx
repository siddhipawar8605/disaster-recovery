import { Link } from 'react-router-dom';
import { Home, Compass } from 'lucide-react';
import Logo from '../components/Logo.jsx';

export default function NotFound() {
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden px-6">
      <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-40" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-96 w-96 -translate-x-1/2 rounded-full bg-iris-500/20 blur-[120px]" />
      <div className="relative z-10 text-center">
        <div className="mb-8 flex justify-center"><Logo /></div>
        <p className="font-display text-8xl font-extrabold gradient-text">404</p>
        <h1 className="mt-4 font-display text-2xl font-bold text-white">Page not found</h1>
        <p className="mt-2 text-slate-400">The page you're looking for has been moved or doesn't exist.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/" className="btn-primary"><Home size={16} /> Go home</Link>
          <Link to="/login" className="btn-ghost"><Compass size={16} /> Sign in</Link>
        </div>
      </div>
    </div>
  );
}
