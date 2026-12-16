import { useAuth } from '../../context/AuthContext';

export default function AccountPage() {
  const { user } = useAuth();
  return (
    <div className="max-w-lg space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">Mon compte</h1>
      <div className="card space-y-3 text-sm">
        <div className="flex justify-between"><span className="text-slate-500">Nom</span><span className="font-semibold">{user?.name}</span></div>
        <div className="flex justify-between"><span className="text-slate-500">E-mail</span><span className="font-semibold">{user?.email}</span></div>
        <div className="flex justify-between"><span className="text-slate-500">Rôle</span><span className="font-semibold text-brand-700">{user?.role}</span></div>
        <div className="flex justify-between"><span className="text-slate-500">Statut</span><span className="font-semibold text-emerald-700">{user?.status}</span></div>
      </div>
    </div>
  );
}
