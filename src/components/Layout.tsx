import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Bell, Home, Send, UserCircle } from 'lucide-react';
import { getCurrentUser } from '../lib/api';
import { disconnectSocket, getSocket } from '../lib/socket';
import UserSearch from './UserSearch';
import logo from '../assets/sapa-icon.svg';

const navIconClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center ${isActive ? 'text-brand' : 'text-slate-400 hover:text-slate-900'}`;

export default function Layout() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const [notifCount, setNotifCount] = useState(0);

  useEffect(() => {
    const socket = getSocket();
    socket.on('new_notification', () => setNotifCount((n) => n + 1));
    return () => {
      socket.off('new_notification');
    };
  }, []);

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    disconnectSocket();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <img src={logo} alt="Sapa" className="h-7 w-7" />
            <span className="font-extrabold text-slate-900">Sapa</span>
          </Link>
          <nav className="flex shrink-0 items-center gap-5">
            <NavLink to="/" end className={navIconClass} title="Feed" aria-label="Feed">
              <Home size={20} />
            </NavLink>
            <NavLink to="/messages" className={navIconClass} title="Messages" aria-label="Messages">
              <Send size={20} />
            </NavLink>
            <NavLink
              to="/notifications"
              className={navIconClass}
              onClick={() => setNotifCount(0)}
              title="Notifications"
              aria-label="Notifications"
            >
              <span className="relative flex">
                <Bell size={20} />
                {notifCount > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand px-1 text-[10px] font-semibold text-white">
                    {notifCount}
                  </span>
                )}
              </span>
            </NavLink>
            {user && (
              <NavLink to={`/profile/${user.username}`} className={navIconClass} title="Profile" aria-label="Profile">
                <UserCircle size={20} />
              </NavLink>
            )}
          </nav>
          <div className="flex min-w-0 flex-1 items-center justify-end gap-3">
            <UserSearch />
            <button onClick={logout} className="shrink-0 text-sm text-slate-500 hover:underline">
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
