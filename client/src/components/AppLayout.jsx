import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, Map, Users, BarChart3, LogOut, ShieldCheck, HeartHandshake, Siren } from 'lucide-react';
import Logo from './Logo.jsx';
import NotificationBell from './NotificationBell.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';

const NAV = {
  victim: [
    { to: '/victim', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/report', label: 'Report disaster', icon: PlusCircle },
  ],
  volunteer: [
    { to: '/volunteer', label: 'Dashboard', icon: LayoutDashboard, end: true },
  ],
  admin: [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/map', label: 'Live map', icon: Map },
  ],
};

const ROLE_META = {
  victim: { icon: Siren, label: 'Victim' },
  volunteer: { icon: HeartHandshake, label: 'Volunteer' },
  admin: { icon: ShieldCheck, label: 'Administrator' },
};

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { connected } = useSocket();
  const navigate = useNavigate();
  const links = NAV[user?.role] || [];
  const meta = ROLE_META[user?.role] || ROLE_META.victim;
  const RoleIcon = meta.icon;

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      {/* Sidebar */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-white/10 bg-ink-900/60 px-5 py-6 backdrop-blur-xl lg:flex">
        <Logo to={`/${user?.role}`} />

        <div className="mt-8 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-iris-500/30 to-brand-400/20 text-brand-200">
            <RoleIcon size={18} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
            <p className="text-xs text-slate-400">{meta.label}</p>
          </div>
        </div>

        <nav className="mt-6 flex-1 space-y-1.5">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-gradient-to-r from-brand-500/20 to-iris-500/10 text-white ring-1 ring-white/10'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto space-y-3">
          <div className="flex items-center gap-2 px-1 text-xs text-slate-500">
            <span className={`h-2 w-2 rounded-full ${connected ? 'bg-emerald-400' : 'bg-slate-600'}`} />
            {connected ? 'Live · real-time on' : 'Connecting…'}
          </div>
          <button onClick={() => { logout(); navigate('/login'); }} className="btn-ghost w-full">
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-h-screen flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-white/10 bg-ink-950/70 px-4 py-3 backdrop-blur-xl sm:px-6">
          <div className="lg:hidden"><Logo to={`/${user?.role}`} /></div>
          {/* Mobile nav */}
          <nav className="hidden items-center gap-1 lg:flex">
            {links.slice(0, 4).map(({ to, label, end }) => (
              <NavLink key={to} to={to} end={end}
                className={({ isActive }) => `rounded-lg px-3 py-1.5 text-sm ${isActive ? 'text-white' : 'text-slate-400 hover:text-white'}`}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2.5">
            <NotificationBell />
            <button onClick={() => { logout(); navigate('/login'); }} className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 lg:hidden">
              <LogOut size={18} />
            </button>
          </div>
        </header>

        {/* Mobile bottom tab bar */}
        <nav className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-white/10 bg-ink-900/90 px-2 py-2 backdrop-blur-xl lg:hidden">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) => `flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[10px] font-medium ${isActive ? 'text-brand-300' : 'text-slate-400'}`}>
              <Icon size={20} />
              {label.split(' ')[0]}
            </NavLink>
          ))}
        </nav>

        <main className="flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
