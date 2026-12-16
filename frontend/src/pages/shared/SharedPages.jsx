import { useState } from 'react';
import { AlertTriangle, RotateCcw, Sliders } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useFarm } from '../../context/FarmContext';
import FarmMapSvg from '../../components/FarmMapSvg';

export function FarmMapPage() {
  const { snapshot } = useFarm();
  const [selected, setSelected] = useState(null);
  const sectors = snapshot?.sectors || [];
  const active = selected || sectors[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mon exploitation</h1>
        <p className="text-sm text-slate-500">Schéma hydraulique 2D en temps réel — Domaine Souss Nord</p>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <FarmMapSvg farm={snapshot?.farm} sectors={sectors} selectedSectorId={active?.id} onSelectSector={setSelected} />
        </div>
        <div className="card space-y-3">
          <h2 className="text-base font-bold text-slate-900">{active ? `${active.name} (${active.code})` : 'Secteur'}</h2>
          {active && (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Culture</span><span className="font-semibold">{active.crop}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Superficie</span><span className="font-semibold">{active.area_ha} ha</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Débit nominal</span><span className="font-semibold">{active.nominal_flow_m3h} m³/h</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Humidité (info)</span><span className="font-semibold">{active.soil_humidity_pct}%</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Vanne</span><span className="font-semibold">{active.valve_open ? 'Ouverte' : 'Fermée'}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Batterie</span><span className="font-semibold">{active.battery_pct}%</span></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function HistoryPage() {
  const { history } = useFarm();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">Historique des irrigations</h1>
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="py-2.5">Secteur</th>
              <th className="py-2.5">Mode</th>
              <th className="py-2.5">Statut</th>
              <th className="py-2.5">Durée (min)</th>
              <th className="py-2.5">Eau estimée</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {history.length === 0 ? (
              <tr><td colSpan={5} className="py-6 text-center text-slate-400">Aucun cycle enregistré.</td></tr>
            ) : (
              history.map((r) => (
                <tr key={r.id}>
                  <td className="py-2.5 font-semibold">{r.sector_code} — {r.sector_name}</td>
                  <td className="py-2.5">{r.mode}</td>
                  <td className="py-2.5">{r.status}</td>
                  <td className="py-2.5">{r.actual_duration_min} / {r.planned_duration_min}</td>
                  <td className="py-2.5">{r.estimated_volume_m3} m³</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AlertsPage() {
  const { user } = useAuth();
  const { snapshot, refresh } = useFarm();
  const [msg, setMsg] = useState('');
  const farm = snapshot?.farm;
  const alerts = snapshot?.alerts || [];

  const handleReset = async () => {
    try {
      const { data } = await api.post('/safety/reset');
      setMsg(data.message);
      refresh();
    } catch (err) {
      setMsg(err.response?.data?.detail || 'Réinitialisation refusée.');
    }
  };

  const injectFault = async (payload, label) => {
    await api.post('/simulation/faults', payload);
    setMsg(`Scénario terrain appliqué : ${label}`);
    refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Alertes techniques &amp; Sécurité terrain</h1>
          <p className="text-sm text-slate-500">Incidents détectés sur le réseau hydraulique, les vannes et la liaison LoRa.</p>
        </div>
        {user?.role === 'ADMIN' && farm?.safety_locked && (
          <button onClick={handleReset} className="btn-primary">
            <RotateCcw className="h-4 w-4" /> Réinitialiser la sécurité
          </button>
        )}
      </div>

      {msg && <div className="rounded-lg border border-brand-200 bg-brand-50 p-3 text-sm text-brand-800">{msg}</div>}

      <div className="card space-y-3">
        <h2 className="text-base font-bold text-slate-900">Journal des alertes</h2>
        {alerts.length === 0 ? (
          <p className="text-sm text-slate-500">Aucune alerte enregistrée.</p>
        ) : (
          alerts.map((a) => (
            <div
              key={a.id}
              className={`flex items-start justify-between rounded-lg border p-3 text-sm ${
                a.severity === 'CRITICAL'
                  ? 'border-red-200 bg-red-50/70'
                  : 'border-amber-200 bg-amber-50/70'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className={`mt-0.5 h-4 w-4 shrink-0 ${a.severity === 'CRITICAL' ? 'text-red-600' : 'text-amber-600'}`} />
                <div>
                  <div className="font-semibold text-slate-900">{a.alert_type} • {a.severity}</div>
                  <div className="text-xs text-slate-700">{a.message}</div>
                </div>
              </div>
              <span className="rounded bg-white px-2 py-0.5 text-xs font-medium text-slate-700 shadow-sm">{a.status}</span>
            </div>
          ))
        )}
      </div>

      {user?.role === 'ADMIN' && import.meta.env.VITE_APP_MODE === 'SIMULATION' && (
        <div className="card border-amber-300 bg-amber-50/50 space-y-4">
          <div className="flex items-center gap-2 font-bold text-amber-900">
            <Sliders className="h-4 w-4" />
            Simulateur d&apos;incidents terrain réels (Mode SIMULATION uniquement)
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => injectFault({ reservoir_volume_m3: 8 }, 'Bassin critique (8 m³)')} className="btn-secondary text-xs">
              Bassin critique (8 m³)
            </button>
            <button onClick={() => injectFault({ leakage_m3h: 7 }, 'Casse conduite / Fuite (+7 m³/h)')} className="btn-secondary text-xs">
              Fuite / Casse conduite (+7 m³/h)
            </button>
            <button onClick={() => injectFault({ filter_fault: true }, 'Filtre colmaté')} className="btn-secondary text-xs">
              Filtre colmaté
            </button>
            <button onClick={() => injectFault({ pump_fault: true }, 'Panne pompe PM')} className="btn-secondary text-xs">
              Panne pompe PM
            </button>
            <button onClick={() => injectFault({ sector_id: 'sec_ev1', valve_stuck: true }, 'Vanne EV1 bloquée')} className="btn-secondary text-xs">
              Vanne EV1 bloquée
            </button>
            <button onClick={() => injectFault({ sector_id: 'sec_ev1', battery_pct: 8 }, 'Batterie EV1 critique (8%)')} className="btn-secondary text-xs">
              Batterie EV1 faible (8%)
            </button>
            <button onClick={() => injectFault({ radio_connected: false }, 'Perte liaison LoRa')} className="btn-secondary text-xs">
              Coupure radio LoRa
            </button>
            <button
              onClick={() =>
                injectFault(
                  { reservoir_volume_m3: 160, filter_fault: false, pump_fault: false, radio_connected: true, leakage_m3h: 0, sector_id: 'sec_ev1', valve_stuck: false, battery_pct: 100 },
                  'Retour à l’état normal'
                )
              }
              className="btn-primary text-xs"
            >
              Restaurer état normal
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
