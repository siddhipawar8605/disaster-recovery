import { useEffect, useRef, useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import api from '../lib/api.js';
import { useSocket } from '../context/SocketContext.jsx';

export default function NotificationBell() {
  const { socket } = useSocket();
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const unread = items.filter((n) => !n.is_read).length;

  useEffect(() => {
    api.get('/notifications').then(({ data }) => setItems(data)).catch(() => {});
  }, []);

  useEffect(() => {
    const s = socket.current;
    if (!s) return;
    const onNotif = (n) => setItems((prev) => [n, ...prev]);
    s.on('notification', onNotif);
    return () => s.off('notification', onNotif);
  }, [socket]);

  useEffect(() => {
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  async function markAll() {
    await api.patch('/notifications/read-all').catch(() => {});
    setItems((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10"
      >
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 grid h-5 min-w-[20px] place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-white/10 bg-ink-850/95 shadow-card backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <p className="text-sm font-semibold text-white">Notifications</p>
              {unread > 0 && (
                <button onClick={markAll} className="flex items-center gap-1 text-xs text-brand-300 hover:text-brand-200">
                  <Check size={13} /> Mark all read
                </button>
              )}
            </div>
            <div className="max-h-80 overflow-y-auto">
              {items.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-slate-500">You're all caught up.</p>
              ) : (
                items.map((n) => (
                  <div key={n.id} className={`flex gap-3 border-b border-white/5 px-4 py-3 ${n.is_read ? '' : 'bg-brand-400/[0.04]'}`}>
                    <span className={`mt-1.5 h-2 w-2 flex-none rounded-full ${n.is_read ? 'bg-slate-600' : 'bg-brand-400'}`} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-100">{n.title}</p>
                      <p className="text-xs text-slate-400">{n.message}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
