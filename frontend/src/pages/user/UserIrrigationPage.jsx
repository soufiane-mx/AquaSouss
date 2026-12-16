import { useState } from 'react';
import { AlertCircle, AlertOctagon, CheckCircle2, Lock, Play, Square } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useFarm } from '../../context/FarmContext';

export default function UserIrrigationPage() {
  const { user } = useAuth();
  const { snapshot, refresh } = useFarm();
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  const farm = snapshot?.farm;
  const sectors = snapshot?.sectors || [];
  const queue = snapshot?.queue || [];
  const activeRun = queue[0] || null;
  const tankPct = farm ? Math.round((farm.reservoir_volume_m3 / farm.reservoir_capacity_m3) * 100) : 80;

  const handleStart = async (sectorId) => {
    setBusy(true);
    try {
      const { data } = await api.post('/irrigation/start', { sector_id: sectorId });
      setFeedback({ type: 'success', text: data.message });
      refresh();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.detail || 'Commande refusée.' });
    } finally {
      setBusy(false);
    }
  };

  const handleStop = async (sectorId) => {
    setBusy(true);
    try {
      const { data } = await api.post('/irrigation/stop', { sector_id: sectorId });
      setFeedback({ type: 'success', text: data.message });
      refresh();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.detail || "Impossible d'arrêter." });
    } finally {
      setBusy(false);
    }
  };

  const handleEmergency = async () => {
    if (!window.confirm("Déclencher l'ARRÊT D'URGENCE ?")) return;
    await api.post('/safety/emergency-stop');
    setFeedback({ type: 'error', text: "Arrêt d'urgence activé. Contactez l'administrateur pour réinitialiser." });
    refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Irrigation</h1>
          <p className="text-sm text-slate-500">
            Bonjour {user?.name || 'Youssef'}. Voici les secteurs qui vous sont assignés.
          </p>
        </div>
        <button onClick={handleEmergency} className="btn-danger">
          <AlertOctagon className="h-4 w-4" />
          ARRÊT D&apos;URGENCE
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card">
          <div className="text-xs text-slate-500">Pompe PM</div>
          <div className="mt-1 text-lg font-bold">{farm?.pump_on ? 'En marche' : 'Arrêtée'}</div>
        </div>
        <div className="card">
          <div className="text-xs text-slate-500">Niveau du bassin</div>
          <div className="mt-1 text-lg font-bold">{tankPct}% • {farm?.reservoir_volume_m3 ?? 160} m³</div>
        </div>
        <div className="card">
          <div className="text-xs text-slate-500">Débit actuel</div>
          <div className="mt-1 text-lg font-bold">{farm?.current_flow_m3h ?? 0} m³/h</div>
        </div>
      </div>

      {feedback.text && (
        <div
          className={`flex items-center gap-2 rounded-lg border p-3.5 text-sm ${
            feedback.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          {feedback.type === 'error' ? <AlertCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {sectors.map((s) => {
          const perm = s.permissions || {};
          const isRunningHere = activeRun?.sector_id === s.id;

          return (
            <div key={s.id} className="card flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold text-brand-600">{s.code} • Horloge {s.code.replace('EV', '')}</div>
                <h2 className="text-base font-bold text-slate-900">{s.name}</h2>
                <p className="text-xs text-slate-500">{s.crop} • {s.area_ha} ha • Humidité {s.soil_humidity_pct}%</p>

                {!perm.can_view && !perm.can_start_manual ? (
                  <div className="mt-5 rounded-lg bg-slate-50 p-4 text-center text-xs text-slate-500">
                    <Lock className="mx-auto mb-1.5 h-5 w-5 text-slate-400" />
                    <div className="font-semibold text-slate-700">Commande non autorisée</div>
                    <p className="mt-1">Demandez l&apos;accès à l&apos;administrateur si nécessaire.</p>
                  </div>
                ) : s.irrigation_mode === 'AUTOMATIC' ? (
                  <div className="mt-4 rounded-lg bg-brand-50 p-3 text-xs text-brand-800">
                    <div className="font-semibold">Mode Automatique (lecture seule)</div>
                    <p className="mt-1">Géré automatiquement par l&apos;administrateur.</p>
                  </div>
                ) : (
                  <div className="mt-4 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Mode</span>
                      <span className="font-semibold">Manuel</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Durée autorisée</span>
                      <span className="font-semibold">{s.authorized_manual_duration_min} min (fixée par l&apos;admin)</span>
                    </div>
                  </div>
                )}
              </div>

              {perm.can_start_manual && s.irrigation_mode === 'MANUAL' && (
                <div className="mt-5 flex gap-2">
                  <button
                    onClick={() => handleStart(s.id)}
                    disabled={busy || s.status !== "IDLE" || farm?.safety_locked}
                    className="btn-primary flex-1"
                  >
                    <Play className="h-4 w-4" /> {s.status === "REQUESTED" ? "En attente admin..." : "Demander"}
                  </button>
                  {perm.can_stop && (
                    <button
                      onClick={() => handleStop(s.id)}
                      disabled={busy || !isRunningHere}
                      className="btn-secondary flex-1"
                    >
                      <Square className="h-4 w-4" /> Arrêter
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}


