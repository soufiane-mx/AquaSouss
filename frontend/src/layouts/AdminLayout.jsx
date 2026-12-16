import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bot,
  Droplets,
  History,
  LayoutDashboard,
  LogOut,
  Map,
  Radio,
  User,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PendingRequestsBanner from '../components/PendingRequestsBanner';

const adminNav = [
  { to: '/admin/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { to: '/admin/farm', label: 'Mon exploitation', icon: Map },
  { to: '/admin/irrigation', label: 'Irrigation', icon: Droplets },
  { to: '/admin/team', label: 'Mon équipe', icon: Users },
  { to: '/admin/history', label: 'Historique', icon: History },
  { to: '/admin/alerts', label: 'Alertes', icon: AlertTriangle },
  { to: '/admin/chatbot', label: 'Assistant AquaSouss', icon: Bot },
  { to: '/admin/account', label: 'Mon compte', icon: User },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-surface-bg">
      <aside className="flex w-64 shrink-0 flex-col border-r border-surface-border bg-white">
        <div className="flex items-center gap-2.5 border-b border-surface-border px-5 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Droplets className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-bold text-slate-900">AquaSouss</div>
            <div className="text-xs font-medium text-brand-600">Administrateur</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {adminNav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-surface-border p-4">
          <div className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Mode simulation : valeurs théoriques de démonstration.
          </div>
          <button onClick={handleLogout} className="btn-secondary w-full justify-start text-slate-600">
            <LogOut className="h-4 w-4" />
            Déconnexion
          </button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-surface-border bg-white px-6 py-3.5">
          <div className="flex items-center gap-3">
            <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-semibold text-slate-800">
              Domaine Souss Nord
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              <Radio className="h-3.5 w-3.5" />
              Maître ESP32 LoRa connecté
            </span>
            <div className="text-right">
              <div className="text-sm font-semibold text-slate-900">{user?.name || 'Rachid'}</div>
              <div className="text-[11px] font-semibold uppercase text-brand-600">ADMIN</div>
            </div>
          </div>
        </header>

        <main className="flex-1 space-y-5 p-6"><PendingRequestsBanner /><Outlet /></main>
      </div>
    </div>
  );
}

