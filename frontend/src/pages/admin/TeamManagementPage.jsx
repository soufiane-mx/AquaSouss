import { useEffect, useState } from 'react';
import { CheckCircle2, Copy, Shield, UserPlus, Users } from 'lucide-react';
import api from '../../services/api';

export default function TeamManagementPage() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inviteForm, setInviteForm] = useState({ name: '', email: '', job_title: 'Technicien irrigation' });
  const [inviteLink, setInviteLink] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadTeam = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/team');
      setMembers(data);
    } catch {
      setError("Impossible de charger l'équipe.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeam();
  }, []);

  const handleInvite = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setInviteLink('');
    try {
      const { data } = await api.post('/team/invite', inviteForm);
      setMessage(data.message);
      setInviteLink(data.activation_link);
      setInviteForm({ name: '', email: '', job_title: 'Technicien irrigation' });
      loadTeam();
    } catch (err) {
      setError(err.response?.data?.detail || "Erreur lors de l'invitation.");
    }
  };

  const toggleSectorPerm = (memberIdx, sectorIdx, field) => {
    setMembers((prev) =>
      prev.map((m, mi) =>
        mi !== memberIdx
          ? m
          : {
              ...m,
              sectors: m.sectors.map((s, si) => (si !== sectorIdx ? s : { ...s, [field]: !s[field] })),
            }
      )
    );
  };

  const savePermissions = async (member) => {
    setError('');
    setMessage('');
    try {
      await api.put(`/team/${member.user_id}/permissions`, {
        can_view_history: member.can_view_history,
        can_view_alerts: member.can_view_alerts,
        sectors: member.sectors.map((s) => ({
          sector_id: s.sector_id,
          can_view: s.can_view,
          can_start_manual: s.can_start_manual,
          can_stop: s.can_stop,
        })),
      });
      setMessage(`Permissions de ${member.name} enregistrées.`);
    } catch (err) {
      setError(err.response?.data?.detail || 'Erreur de sauvegarde.');
    }
  };

  const toggleStatus = async (member) => {
    const nextStatus = member.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    await api.patch(`/team/${member.user_id}/status`, { status: nextStatus });
    setMessage(`Compte de ${member.name} : ${nextStatus}.`);
    loadTeam();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mon équipe</h1>
        <p className="text-sm text-slate-500">
          Invitez vos techniciens et définissez précisément leurs droits par secteur.
        </p>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}
      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      {inviteLink && (
        <div className="card border-brand-200 bg-brand-50/50 space-y-2">
          <div className="text-xs font-bold uppercase text-brand-700">Lien d&apos;activation (mode démonstration)</div>
          <div className="flex items-center gap-2">
            <input readOnly value={inviteLink} className="input-field bg-white text-xs font-mono" />
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(inviteLink)}
              className="btn-secondary shrink-0 text-xs"
            >
              <Copy className="h-3.5 w-3.5" /> Copier
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleInvite} className="card space-y-4">
        <div className="flex items-center gap-2 text-base font-bold text-slate-900">
          <UserPlus className="h-4 w-4 text-brand-600" />
          Inviter un technicien
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <input
            required
            placeholder="Nom complet (ex. Karim)"
            value={inviteForm.name}
            onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
            className="input-field"
          />
          <input
            required
            type="email"
            placeholder="karim@domaine-souss.ma"
            value={inviteForm.email}
            onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
            className="input-field"
          />
          <input
            placeholder="Poste"
            value={inviteForm.job_title}
            onChange={(e) => setInviteForm({ ...inviteForm, job_title: e.target.value })}
            className="input-field"
          />
        </div>
        <button type="submit" className="btn-primary">
          Générer l&apos;invitation
        </button>
      </form>

      <div className="space-y-4">
        <div className="flex items-center gap-2 text-base font-bold text-slate-900">
          <Users className="h-4 w-4 text-brand-600" />
          Membres de l&apos;exploitation ({members.length})
        </div>

        {loading ? (
          <div className="card text-sm text-slate-500">Chargement...</div>
        ) : (
          members.map((m, mi) => (
            <div key={m.member_id} className="card space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-slate-900">{m.name}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        m.status === 'ACTIVE'
                          ? 'bg-emerald-100 text-emerald-700'
                          : m.status === 'INVITED'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {m.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">{m.email} • {m.job_title}</div>
                </div>

                {m.status !== 'INVITED' && (
                  <button onClick={() => toggleStatus(m)} className="btn-secondary text-xs">
                    {m.status === 'ACTIVE' ? 'Suspendre' : 'Réactiver'}
                  </button>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-slate-500">
                    <tr>
                      <th className="py-2">Secteur</th>
                      <th className="py-2 text-center">Voir</th>
                      <th className="py-2 text-center">Démarrer (Manuel)</th>
                      <th className="py-2 text-center">Arrêter</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {m.sectors.map((s, si) => (
                      <tr key={s.sector_id}>
                        <td className="py-2 font-semibold text-slate-800">{s.sector_code} — {s.sector_name}</td>
                        <td className="py-2 text-center">
                          <input type="checkbox" checked={s.can_view} onChange={() => toggleSectorPerm(mi, si, 'can_view')} />
                        </td>
                        <td className="py-2 text-center">
                          <input type="checkbox" checked={s.can_start_manual} onChange={() => toggleSectorPerm(mi, si, 'can_start_manual')} />
                        </td>
                        <td className="py-2 text-center">
                          <input type="checkbox" checked={s.can_stop} onChange={() => toggleSectorPerm(mi, si, 'can_stop')} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end">
                <button onClick={() => savePermissions(m)} className="btn-primary text-xs">
                  <Shield className="h-3.5 w-3.5" /> Enregistrer les permissions
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
