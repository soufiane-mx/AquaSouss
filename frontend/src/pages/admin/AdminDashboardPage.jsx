import { Link, useNavigate } from 'react-router-dom';
import {
  AlertOctagon,
  AlertTriangle,
  BatteryCharging,
  Clock,
  Droplets,
  Gauge,
  Play,
  Power,
  Radio,
  ShieldAlert,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useFarm } from '../../context/FarmContext';
import FarmMapSvg from '../../components/FarmMapSvg';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const { snapshot, history, refresh } = useFarm();
  const navigate = useNavigate();

  const farm = snapshot?.farm;
  const sectors = snapshot?.sectors || [];
  const clock = snapshot?.clock;
  const alerts = snapshot?.alerts || [];
  const activeSector = sectors.find((s) => s.valve_open || s.status === 'IRRIGATING');

  const tankPct = farm ? Math.round((farm.reservoir_volume_m3 / farm.reservoir_capacity_m3) * 100) : 80;
  const currentFlow = farm?.current_flow_m3h ?? (farm?.pump_on && activeSector ? activeSector.nominal_flow_m3h + farm.leakage_m3h : 0);

  const handleEmergencyStop = async () => {
    if (!window.confirm("Déclencher l'ARRÊT D'URGENCE et verrouiller l'installation ?")) return;
    await api.post('/safety/emergency-stop');
    refresh();
  };

  const chartData = history.slice(0, 7).reverse().map((h, idx) => ({
    name: `${h.sector_code} #${idx + 1}`,
    eau: Number(h.estimated_volume_m3 || 0),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Bonjour, {user?.name || 'Rachid'}</h1>
          <p className="text-sm text-slate-500">
            {farm?.name || 'Domaine Souss Nord'} • {farm?.location || 'Souss-Massa, Maroc'} • 8 hectares
            {clock && (
              <span className="ml-3 inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                <Clock className="h-3 w-3" /> {clock.day_label} {clock.time_str} (simulée)
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/admin/irrigation" className="btn-primary">
            <Play className="h-4 w-4" />
            Aller à l&apos;irrigation
          </Link>
          <button onClick={handleEmergencyStop} className="btn-danger">
            <AlertOctagon className="h-4 w-4" />
            Arrêt d&apos;urgence
          </button>
        </div>
      </div>

      {farm?.safety_locked && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-red-800">
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-6 w-6 shrink-0 text-red-600" />
            <div>
              <div className="font-bold">Installation verrouillée par la sécurité</div>
              <div className="text-sm">Raison : {farm.safety_lock_reason || 'Défaut technique'}</div>
            </div>
          </div>
          <Link to="/admin/alerts" className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700">
            Gérer et réinitialiser
          </Link>
        </div>
      )}

      {/* 4 cartes KPI (Débit uniquement, sans pression) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="card">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Niveau du bassin</span>
            <Droplets className="h-4 w-4 text-brand-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {tankPct}% <span className="text-sm font-normal text-slate-500">({farm?.reservoir_volume_m3 ?? 160}/{farm?.reservoir_capacity_m3 ?? 200} m³)</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div className={`h-full ${tankPct <= 10 ? 'bg-red-500' : 'bg-brand-600'}`} style={{ width: `${tankPct}%` }} />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Pompe principale PM</span>
            <Power className={`h-4 w-4 ${farm?.pump_on ? 'text-emerald-600' : 'text-slate-400'}`} />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{farm?.pump_on ? 'En marche' : 'Arrêtée'}</div>
          <p className="mt-1 text-xs text-slate-500">
            {farm?.pump_on ? 'ON — circulation active' : 'OFF — au repos'} • Max 25 m³/h
          </p>
        </div>

        <div className="card">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Débit actuel</span>
            <Gauge className="h-4 w-4 text-brand-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {currentFlow} m³/h
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Capacité pompe : {farm?.pump_capacity_m3h ?? 25} m³/h • Fuite : {farm?.leakage_m3h ?? 0} m³/h
          </p>
        </div>

        <div className="card">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Secteur actif</span>
            <Radio className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{activeSector ? activeSector.name : 'Aucun'}</div>
          <p className="mt-1 text-xs text-slate-500">
            {activeSector ? `${activeSector.code} ouverte (${activeSector.crop})` : 'EV1, EV2, EV3 fermées'}
          </p>
        </div>
      </div>

      {/* Carte 2D + Alertes */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Vue d&apos;ensemble de l&apos;exploitation</h2>
              <p className="text-xs text-slate-500">Schéma 2D — cliquez sur un secteur pour le piloter</p>
            </div>
            <Link to="/admin/farm" className="text-xs font-semibold text-brand-600 hover:underline">
              Ouvrir Mon exploitation →
            </Link>
          </div>
          <FarmMapSvg farm={farm} sectors={sectors} onSelectSector={() => navigate('/admin/irrigation')} />
        </div>

        <div className="card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Alertes techniques</h2>
              <Link to="/admin/alerts" className="text-xs font-semibold text-brand-600 hover:underline">
                Voir tout
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {alerts.length === 0 ? (
                <p className="rounded-lg bg-slate-50 p-4 text-center text-xs text-slate-500">
                  Aucune alerte technique active.
                </p>
              ) : (
                alerts.slice(0, 4).map((a) => (
                  <div
                    key={a.id}
                    className={`rounded-lg border p-3 text-xs ${
                      a.severity === 'CRITICAL'
                        ? 'border-red-200 bg-red-50 text-red-800'
                        : 'border-amber-200 bg-amber-50 text-amber-800'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-semibold">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {a.alert_type}
                    </div>
                    <p className="mt-1">{a.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3 Cartes secteurs */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {sectors.map((s) => (
          <div key={s.id} className="card">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-brand-600">
                  {s.code} • Horloge {s.code.replace('EV', '')}
                </div>
                <h3 className="text-base font-bold text-slate-900">{s.name}</h3>
                <p className="text-xs text-slate-500">{s.crop} • {s.area_ha} ha</p>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  s.valve_open
                    ? 'bg-emerald-100 text-emerald-700'
                    : s.status === 'FAULT'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {s.valve_open ? 'Irrigation' : s.status === 'IDLE' ? 'Au repos' : s.status}
              </span>
            </div>

            <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Humidité du sol (info)</span>
                <span className="font-semibold text-slate-800">{s.soil_humidity_pct}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Débit nominal</span>
                <span className="font-semibold text-slate-800">{s.nominal_flow_m3h} m³/h</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Durée manuelle autorisée</span>
                <span className="font-semibold text-slate-800">{s.authorized_manual_duration_min} min</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Radio / Batterie</span>
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                  <BatteryCharging className="h-3.5 w-3.5" /> {s.radio_online ? 'Connectée' : 'Hors ligne'} • {s.battery_pct}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Mode configuré</span>
                <span className="font-semibold text-brand-700">
                  {s.irrigation_mode === 'MANUAL' ? 'Manuel' : 'Automatique'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Graphique Consommation d'eau uniquement (sans énergie) */}
      <div className="card">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900">Consommation d&apos;eau estimée (m³)</h2>
          <p className="text-xs text-slate-500">Volumes calculés à partir du débit nominal et de la durée des cycles</p>
        </div>
        {chartData.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">
            Lancez une irrigation pour voir apparaître la consommation d&apos;eau estimée.
          </p>
        ) : (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="eau" name="Eau estimée (m³)" fill="#0d7c86" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
