import { useState } from 'react';
import {
  AlertCircle,
  AlertOctagon,
  BatteryCharging,
  CheckCircle2,
  Clock,
  Play,
  Radio,
  Send,
  Square,
} from 'lucide-react';
import api from '../../services/api';
import { useFarm } from '../../context/FarmContext';

const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

export default function AdminIrrigationPage() {
  const { snapshot, schedules, refresh } = useFarm();
  const [tab, setTab] = useState('manual');
  const [selectedId, setSelectedId] = useState('sec_ev1');
  const [manualDur, setManualDur] = useState(30);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  const farm = snapshot?.farm;
  const sectors = snapshot?.sectors || [];
  const queue = snapshot?.queue || [];
  const activeRun = queue[0] || null;
  const selectedSector = sectors.find((s) => s.id === selectedId) || sectors[0];
  const selectedSchedule = schedules.find((sc) => sc.sector_id === selectedSector?.id);

  const [schForm, setSchForm] = useState({
    start_time: '06:00',
    duration_min: 30,
    weekdays_mask: 21,
    enabled: false,
  });

  const selectSector = (sec) => {
    setSelectedId(sec.id);
    setManualDur(sec.authorized_manual_duration_min);
    const sc = schedules.find((x) => x.sector_id === sec.id);
    if (sc) {
      setSchForm({
        start_time: sc.start_time,
        duration_min: sc.duration_min,
        weekdays_mask: sc.weekdays_mask,
        enabled: sc.enabled,
      });
    }
  };

  const showMsg = (type, text) => setFeedback({ type, text });

  const handleModeSwitch = async (sec, mode) => {
    setBusy(true);
    try {
      await api.put(`/sectors/${sec.id}/configuration`, {
        irrigation_mode: mode,
        authorized_manual_duration_min: sec.authorized_manual_duration_min,
      });
      showMsg('success', `${sec.code} passé en mode ${mode === 'MANUAL' ? 'Manuel' : 'Automatique'}.`);
      refresh();
    } catch (err) {
      showMsg('error', err.response?.data?.detail || 'Erreur de configuration.');
    } finally {
      setBusy(false);
    }
  };

  const handleStartManual = async () => {
    if (!selectedSector) return;
    setBusy(true);
    try {
      const { data } = await api.post('/irrigation/start', {
        sector_id: selectedSector.id,
        duration_min: Number(manualDur),
      });
      showMsg('success', data.message);
      refresh();
    } catch (err) {
      showMsg('error', err.response?.data?.detail || 'Impossible de démarrer.');
    } finally {
      setBusy(false);
    }
  };

  const handleStop = async () => {
    setBusy(true);
    try {
      const { data } = await api.post('/irrigation/stop', {});
      showMsg('success', data.message);
      refresh();
    } catch (err) {
      showMsg('error', err.response?.data?.detail || "Impossible d'arrêter.");
    } finally {
      setBusy(false);
    }
  };

  const handleEmergencyStop = async () => {
    if (!window.confirm("Déclencher l'ARRÊT D'URGENCE ?")) return;
    await api.post('/safety/emergency-stop');
    showMsg('error', "Arrêt d'urgence activé. Installation verrouillée.");
    refresh();
  };

  const toggleDay = (idx) => {
    setSchForm((f) => ({ ...f, weekdays_mask: f.weekdays_mask ^ (1 << idx) }));
  };

  const handleSaveSchedule = async (sendToStation = false) => {
    if (!selectedSchedule) return;
    setBusy(true);
    try {
      await api.put(`/schedules/${selectedSchedule.id}`, {
        start_time: schForm.start_time,
        duration_min: Number(schForm.duration_min),
        weekdays_mask: schForm.weekdays_mask,
        enabled: schForm.enabled,
      });
      if (sendToStation) {
        const { data } = await api.post(`/schedules/${selectedSchedule.id}/send`);
        showMsg('success', data.message);
      } else {
        showMsg('success', 'Programme sauvegardé (en attente de confirmation radio).');
      }
      refresh();
    } catch (err) {
      showMsg('error', err.response?.data?.detail || 'Erreur lors de la programmation.');
    } finally {
      setBusy(false);
    }
  };

  const estVolume = selectedSector
    ? ((selectedSector.nominal_flow_m3h * Number(manualDur)) / 60).toFixed(1)
    : '0.0';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Irrigation</h1>
          <p className="text-sm text-slate-500">
            Un seul secteur à la fois : les demandes sont traitées séquentiellement par le maître ESP32.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`rounded-lg px-3 py-2 text-xs font-bold ${
              farm?.pump_on ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
            }`}
          >
            Pompe PM : {farm?.pump_on ? 'ON' : 'OFF'}
          </span>
          <button onClick={handleEmergencyStop} className="btn-danger">
            <AlertOctagon className="h-4 w-4" />
            Arrêt d&apos;urgence
          </button>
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
        {sectors.map((s) => (
          <div
            key={s.id}
            onClick={() => selectSector(s)}
            className={`card cursor-pointer transition ${
              selectedSector?.id === s.id ? 'ring-2 ring-brand-600' : 'hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-brand-600">
                  {s.code} • Horloge {s.code.replace('EV', '')}
                </div>
                <div className="text-base font-bold text-slate-900">{s.name}</div>
                <div className="text-xs text-slate-500">{s.crop} • {s.area_ha} ha</div>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                {s.status === 'IDLE' ? 'Au repos' : s.status}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 p-1" onClick={(e) => e.stopPropagation()}>
              <button
                disabled={busy}
                onClick={() => handleModeSwitch(s, 'MANUAL')}
                className={`rounded-md py-1.5 text-xs font-semibold transition ${
                  s.irrigation_mode === 'MANUAL' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600'
                }`}
              >
                Manuel
              </button>
              <button
                disabled={busy}
                onClick={() => handleModeSwitch(s, 'AUTOMATIC')}
                className={`rounded-md py-1.5 text-xs font-semibold transition ${
                  s.irrigation_mode === 'AUTOMATIC' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600'
                }`}
              >
                Automatique
              </button>
            </div>

            <div className="mt-3 space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Vanne</span>
                <span className="font-semibold">{s.valve_open ? 'Ouverte (ON)' : 'Fermée (OFF)'}</span>
              </div>
              <div className="flex justify-between">
                <span>Radio / Batterie</span>
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                  <Radio className="h-3 w-3" /> {s.radio_online ? 'OK' : 'OFF'} • <BatteryCharging className="h-3 w-3" /> {s.battery_pct}%
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setTab('manual')}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold ${
            tab === 'manual' ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500'
          }`}
        >
          Irrigation manuelle
        </button>
        <button
          onClick={() => setTab('auto')}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold ${
            tab === 'auto' ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500'
          }`}
        >
          Irrigation automatique
        </button>
      </div>

      {tab === 'manual' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="card space-y-4">
            <h2 className="text-base font-bold text-slate-900">Commande manuelle</h2>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Secteur sélectionné</label>
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold">
                {selectedSector ? `${selectedSector.name} • ${selectedSector.code} (${selectedSector.crop})` : '—'}
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs font-medium text-slate-600">
                <span>Durée (5 à 120 min)</span>
                <span className="font-bold text-brand-700">{manualDur} min</span>
              </div>
              <input
                type="range"
                min={5}
                max={120}
                step={5}
                value={manualDur}
                onChange={(e) => setManualDur(Number(e.target.value))}
                className="w-full accent-brand-600"
              />
              <p className="mt-1 text-xs text-slate-500">
                Volume estimé (débit {selectedSector?.nominal_flow_m3h} m³/h) : <strong>{estVolume} m³</strong>
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={handleStartManual}
                disabled={busy || Boolean(activeRun) || farm?.safety_locked}
                className="btn-primary flex-1"
              >
                <Play className="h-4 w-4" />
                Démarrer
              </button>
              <button
                onClick={handleStop}
                disabled={busy || !activeRun}
                className="btn-secondary flex-1"
              >
                <Square className="h-4 w-4" />
                Arrêter
              </button>
            </div>
          </div>

          <div className="card space-y-4">
            <h2 className="text-base font-bold text-slate-900">Suivi de commande séquentielle</h2>
            {!activeRun ? (
              <p className="rounded-lg bg-slate-50 p-6 text-center text-sm text-slate-500">
                Aucune irrigation active. La pompe PM ne démarre qu&apos;après confirmation d&apos;ouverture de la vanne.
              </p>
            ) : (
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between rounded-lg bg-brand-50 p-3">
                  <span className="font-semibold text-brand-800">État actuel : {activeRun.status}</span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-brand-700">
                    <Clock className="h-3.5 w-3.5" />
                    {Math.max(0, activeRun.planned_duration_min - activeRun.actual_duration_min).toFixed(0)} min restantes
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg border border-slate-200 p-3">
                    <div className="text-slate-500">Volume d&apos;eau estimé</div>
                    <div className="mt-1 text-base font-bold">{activeRun.estimated_volume_m3} m³</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-3">
                    <div className="text-slate-500">Débit actuel</div>
                    <div className="mt-1 text-base font-bold">{farm?.current_flow_m3h ?? 0} m³/h</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="card max-w-xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Programme automatique — {selectedSector?.code}
            </h2>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                selectedSchedule?.synced ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
              }`}
            >
              {selectedSchedule?.synced ? 'Confirmé par horloge' : 'Non synchronisé'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Heure de départ</label>
              <input
                type="time"
                value={schForm.start_time}
                onChange={(e) => setSchForm({ ...schForm, start_time: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Durée (min)</label>
              <input
                type="number"
                min={5}
                max={120}
                step={5}
                value={schForm.duration_min}
                onChange={(e) => setSchForm({ ...schForm, duration_min: Number(e.target.value) })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">Jours actifs</label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((d, idx) => {
                const active = Boolean(schForm.weekdays_mask & (1 << idx));
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleDay(idx)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      active ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={schForm.enabled}
              onChange={(e) => setSchForm({ ...schForm, enabled: e.target.checked })}
              className="h-4 w-4 rounded text-brand-600"
            />
            Activer ce programme automatique
          </label>

          <div className="flex gap-3 pt-2">
            <button onClick={() => handleSaveSchedule(false)} disabled={busy} className="btn-secondary flex-1">
              Enregistrer
            </button>
            <button onClick={() => handleSaveSchedule(true)} disabled={busy} className="btn-primary flex-1">
              <Send className="h-4 w-4" />
              Envoyer à l&apos;horloge
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
